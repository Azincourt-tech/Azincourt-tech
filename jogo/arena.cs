// Arena do README: cada issue com o título "atacar" vira uma rolagem de d20 contra o chefe.
//
//   dotnet run jogo/arena.cs                                   redesenha o README e a arte
//   dotnet run jogo/arena.cs -- ataques.json respostas.json    processa os ataques e grava as respostas
//
// Rode sempre na raiz do repositório. Para testar com dados marcados: ARENA_DADOS="20,1,7".
#:property PublishAot=false

using System.Security.Cryptography;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.RegularExpressions;

const string ArquivoEstado = "jogo/estado.json";
const string ArquivoReadme = "README.md";
const int MinutosDeDescanso = 60;

var json = new JsonSerializerOptions(JsonSerializerDefaults.Web)
{
    WriteIndented = true,
    Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
};

Chefe[] chefes =
[
    new("Null Errante", "Aparece onde ninguém checou.", 60, Sprites.Fantasma),
    new("Deploy de Sexta", "Subiu às 17h58. Ninguém sabe desfazer.", 80, Sprites.Caveira),
    new("Bug de Produção", "Na minha máquina ele não existe.", 100, Sprites.Besouro)
];

var estado = File.Exists(ArquivoEstado)
    ? JsonSerializer.Deserialize<Estado>(File.ReadAllText(ArquivoEstado), json)!
    : new Estado { Vida = chefes[0].Vida };

var dadosMarcados = new Queue<int>((Environment.GetEnvironmentVariable("ARENA_DADOS") ?? "")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
    .Select(int.Parse));

if (args.Length == 2)
{
    var ataques = JsonSerializer.Deserialize<List<Ataque>>(File.ReadAllText(args[0]), json)!;
    var respostas = new List<Resposta>();

    foreach (var ataque in ataques.OrderBy(a => a.Number))
    {
        var valido = string.Equals(ataque.Title.Trim(), "atacar", StringComparison.OrdinalIgnoreCase)
            && Regex.IsMatch(ataque.Author.Login, "^[A-Za-z0-9-]{1,39}$");

        if (!valido || estado.Processadas.Contains(ataque.Number))
            continue;

        respostas.Add(new(ataque.Number, Atacar(ataque.Author.Login, DateTimeOffset.UtcNow)));
        estado.Processadas.Add(ataque.Number);
    }

    if (respostas.Count > 0)
        estado.Turno++;
    estado.Processadas = estado.Processadas.TakeLast(200).ToList();
    Gravar(args[1], JsonSerializer.Serialize(respostas, json));
    Console.WriteLine($"{respostas.Count} ataque(s) processado(s).");
}

Gravar(ArquivoEstado, JsonSerializer.Serialize(estado, json) + "\n");
// O nome muda a cada turno para o cache de imagens do GitHub não mostrar a arena antiga.
var arquivoArte = $"arte/arena-{estado.Turno}.svg";
foreach (var antiga in Directory.GetFiles("arte", "arena-*.svg"))
    File.Delete(antiga);
Gravar(arquivoArte, DesenharArena());
Gravar(ArquivoReadme, AtualizarReadme(File.ReadAllText(ArquivoReadme)));
return;

string Atacar(string login, DateTimeOffset agora)
{
    if (!estado.Jogadores.TryGetValue(login, out var jogador))
        estado.Jogadores[login] = jogador = new Jogador();

    var descanso = jogador.Ultimo.AddMinutes(MinutosDeDescanso) - agora;
    if (descanso > TimeSpan.Zero)
        return $"Você ainda está recuperando o fôlego. Tente de novo em {Math.Ceiling(descanso.TotalMinutes)} min.";

    var chefe = chefes[estado.Chefe];
    var dado = dadosMarcados.TryDequeue(out var marcado) ? marcado : RandomNumberGenerator.GetInt32(1, 21);
    var dano = Math.Min(dado switch { 1 => 0, 20 => 40, _ => dado }, estado.Vida);

    estado.Vida = dado == 1 ? Math.Min(estado.Vida + 5, chefe.Vida) : estado.Vida - dano;
    jogador.Ultimo = agora;
    jogador.Dano += dano;
    jogador.Golpes++;

    var derrotou = estado.Vida == 0;
    estado.UltimoGolpe = new(login, dado, dano, chefe.Nome, derrotou);

    var texto = dado switch
    {
        1 => $"🎲 **1.** Falha crítica: você tropeça na própria capa, e o {chefe.Nome} recupera 5 de vida.",
        20 => $"🎲 **20!** Acerto crítico: {dano} de dano no {chefe.Nome}.",
        _ => $"🎲 **{dado}.** Você acerta o {chefe.Nome} e causa {dano} de dano."
    };

    if (!derrotou)
        return $"{texto}\n\nRestam {estado.Vida} de {chefe.Vida} de vida. Veja a arena no [perfil](https://github.com/Azincourt-tech).";

    estado.Derrotados++;
    estado.Chefe = (estado.Chefe + 1) % chefes.Length;
    var proximo = chefes[estado.Chefe];
    estado.Vida = proximo.Vida;
    return $"{texto}\n\n**O golpe final foi seu!** O {chefe.Nome} caiu, e o {proximo.Nome} entrou na arena. Veja no [perfil](https://github.com/Azincourt-tech).";
}

string AtualizarReadme(string readme)
{
    var chefe = chefes[estado.Chefe];
    var alt = $"O {chefe.Nome} está com {estado.Vida} de {chefe.Vida} de vida. {Placar()}. {Legenda()}";
    foreach (var (login, j) in Ranking())
        alt += $" {login}: {j.Dano} de dano.";

    var bloco = $"<p><picture><source media=\"(prefers-color-scheme: dark)\" srcset=\"{arquivoArte}\"><img src=\"{arquivoArte}\" alt=\"{E(alt)}\" width=\"100%\"></picture></p>\n";
    var padrao = new Regex("(<!-- arena:inicio -->\\n).*?(<!-- arena:fim -->)", RegexOptions.Singleline);
    readme = readme.ReplaceLineEndings("\n");
    if (!padrao.IsMatch(readme))
        throw new InvalidOperationException("O README não tem os marcadores arena:inicio e arena:fim.");
    return padrao.Replace(readme, m => m.Groups[1].Value + bloco + m.Groups[2].Value, 1);
}

List<KeyValuePair<string, Jogador>> Ranking() => estado.Jogadores
    .Where(j => j.Value.Dano > 0)
    .OrderByDescending(j => j.Value.Dano).ThenBy(j => j.Value.Golpes).ThenBy(j => j.Key)
    .Take(5).ToList();

string Placar() => estado.Derrotados switch
{
    0 => "Nenhum chefe caiu ainda",
    1 => "Um chefe já caiu",
    var n => $"{n} chefes já caíram"
};

string Legenda() => estado.UltimoGolpe switch
{
    null => "Ninguém atacou ainda. Comece você.",
    { Derrotou: true } g => $"{Curto(g.Login)} derrubou o {g.Chefe}!",
    { Dado: 1 } g => $"{Curto(g.Login)} tirou 1 e tropeçou na capa.",
    { Dado: 20 } g => $"{Curto(g.Login)} tirou 20: {g.Dano} de dano!",
    var g => $"{Curto(g.Login)} causou {g.Dano} de dano."
};

static string Curto(string login) => login.Length > 18 ? login[..17] + "…" : login;

string DesenharArena()
{
    var chefe = chefes[estado.Chefe];
    var ranking = Ranking();
    var altura = ranking.Count == 0 ? 226 : 282 + 34 * ranking.Count;
    var barra = (int)Math.Round(400.0 * estado.Vida / chefe.Vida);

    var tabela = new StringBuilder();
    if (ranking.Count > 0)
    {
        tabela.Append($"<rect x=\"16\" y=\"226\" width=\"608\" height=\"{altura - 242}\" rx=\"4\" fill=\"#1f1913\"/>");
        tabela.Append($"<text x=\"32\" y=\"254\" font-size=\"16\" font-weight=\"700\" class=\"brasa\">Heróis da arena</text>");
        tabela.Append($"<text x=\"608\" y=\"254\" font-size=\"15\" text-anchor=\"end\" class=\"apagado\">{Placar()}</text>");
        string[] medalhas = ["#ffba3b", "#cdbda8", "#c4621a"];
        for (var i = 0; i < ranking.Count; i++)
        {
            var (login, j) = ranking[i];
            var y = 288 + 34 * i;
            var cor = i < 3 ? medalhas[i] : "#4d4137";
            tabela.Append($"<g shape-rendering=\"crispEdges\"><path d=\"M35 {y - 17}h15v3h3v15h-3v3h-15v-3h-3v-15h3z\" fill=\"{cor}\"/></g>");
            tabela.Append($"<text x=\"42.5\" y=\"{y - 1}\" font-size=\"14\" font-weight=\"700\" text-anchor=\"middle\"{(i < 3 ? " class=\"escuro\"" : "")}>{i + 1}</text>");
            tabela.Append($"<text x=\"66\" y=\"{y}\" font-size=\"17\">{E(login.Length > 28 ? login[..27] + "…" : login)}</text>");
            tabela.Append($"<text x=\"608\" y=\"{y}\" font-size=\"17\" text-anchor=\"end\">{j.Dano} de dano</text>");
        }
    }

    return $$$"""
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 {{{altura}}}" role="img" aria-label="O {{{E(chefe.Nome)}}}: {{{estado.Vida}}} de {{{chefe.Vida}}} de vida">
        <style>
        text{font-family:ui-monospace,SFMono-Regular,Consolas,Menlo,monospace;fill:#f3e9dc}
        .apagado{fill:#a8998a}.brasa{fill:#f48c06}.escuro{fill:#17130f}
        .chefe{animation:flutua 3s ease-in-out infinite}
        .sombra{animation:sombra 3s ease-in-out infinite;transform-origin:100px 194px}
        .dado{animation:gira 6s ease-in-out infinite;transform-origin:588px 58px}
        @keyframes flutua{50%{transform:translateY(-8px)}}
        @keyframes sombra{50%{transform:scaleX(.86)}}
        @keyframes gira{0%,86%{transform:rotate(0)}93%{transform:rotate(200deg)}100%{transform:rotate(360deg)}}
        @media (prefers-reduced-motion:reduce){*{animation:none!important}}
        </style>
        <rect x=".5" y=".5" width="639" height="{{{altura - 1}}}" rx="8" fill="#17130f" stroke="#33291f"/>
        <ellipse class="sombra" cx="100" cy="194" rx="54" ry="6" fill="#0c0a08"/>
        <g transform="translate(36 44)" shape-rendering="crispEdges"><g class="chefe">{{{Pixels(chefe.Sprite, 8)}}}</g></g>
        <text x="200" y="60" font-size="25" font-weight="700">O {{{E(chefe.Nome)}}}</text>
        <text x="200" y="88" font-size="15" class="apagado">{{{E(chefe.Frase)}}}</text>
        <rect x="200" y="108" width="400" height="20" rx="2" fill="#33291f"/>
        <rect x="200" y="108" width="{{{barra}}}" height="20" rx="2" fill="#f48c06"/>
        <text x="200" y="154" font-size="16">{{{estado.Vida}}} de {{{chefe.Vida}}} de vida</text>
        <text x="200" y="186" font-size="15.5" class="apagado">{{{E(Legenda())}}}</text>
        {{{tabela}}}
        <g class="dado"><path d="M588 28l26 15v30l-26 15-26-15V43z" fill="#221b15" stroke="#f48c06" stroke-width="2"/><path d="M588 40l17 28h-34zM588 28v12M614 43l-9 25M562 43l9 25M588 88l17-20M588 88l-17-20" fill="none" stroke="#f48c06" stroke-opacity=".45"/><text x="588" y="64" font-size="16" font-weight="700" text-anchor="middle">{{{(estado.UltimoGolpe is null ? "?" : estado.UltimoGolpe.Dado.ToString())}}}</text></g>
        </svg>

        """;
}

static string E(string texto) => texto.Replace("&", "&amp;").Replace("<", "&lt;").Replace("\"", "&quot;");

// Cada sprite guarda só a metade esquerda; a direita é o espelho.
static string Pixels(string[] metade, int lado)
{
    var svg = new StringBuilder();
    for (var y = 0; y < metade.Length; y++)
    {
        var linha = metade[y] + new string(metade[y].Reverse().ToArray());
        for (var x = 0; x < linha.Length;)
        {
            var fim = x;
            while (fim < linha.Length && linha[fim] == linha[x]) fim++;
            var cor = linha[x] switch { '#' => "#e9dcc9", '+' => "#c2ad93", 'o' => "#17130f", _ => null };
            if (cor is not null)
                svg.Append($"<rect x=\"{x * lado}\" y=\"{y * lado}\" width=\"{(fim - x) * lado}\" height=\"{lado}\" fill=\"{cor}\"/>");
            x = fim;
        }
    }
    return svg.ToString();
}

static void Gravar(string caminho, string conteudo) =>
    File.WriteAllText(caminho, conteudo.ReplaceLineEndings("\n"), new UTF8Encoding(false));

record Chefe(string Nome, string Frase, int Vida, string[] Sprite);
record Autor(string Login);
record Ataque(int Number, string Title, Autor Author);
record Resposta(int Numero, string Mensagem);
record Golpe(string Login, int Dado, int Dano, string Chefe, bool Derrotou);

class Jogador
{
    public int Dano { get; set; }
    public int Golpes { get; set; }
    public DateTimeOffset Ultimo { get; set; }
}

class Estado
{
    public int Chefe { get; set; }
    public int Vida { get; set; }
    public int Derrotados { get; set; }
    public int Turno { get; set; }
    public Golpe? UltimoGolpe { get; set; }
    public Dictionary<string, Jogador> Jogadores { get; set; } = [];
    public List<int> Processadas { get; set; } = [];
}

static class Sprites
{
    public static readonly string[] Fantasma =
    [
        "......##", "....####", "...#####", "..######", "..######", "..##oo##", "..##oo##", "..##oo##",
        "..######", "..#####o", "..#####o", "..######", "..#####+", "..####++", "..##.+++", "..#...++"
    ];

    public static readonly string[] Caveira =
    [
        "....####", "..######", ".#######", ".#######", ".#ooo###", ".#ooo###", ".#ooo###", ".######o",
        "..+####o", "...+####", "...#####", "...#o#o#", "...#o#o#", "...+++++", "....++++", "........"
    ];

    public static readonly string[] Besouro =
    [
        "..#.....", "...#....", "....#.##", ".....###", ".#...#o#", "..#.####", "...####o", "...#+##o",
        "#####+#o", "..##+##o", "..###+#o", ".##+###o", "#..####o", "...+###o", "..#.+##o", ".#....++"
    ];
}
