// Arena do README: cada issue com o título "atacar" vira uma rolagem de d20 contra o chefe.
//
//   dotnet run jogo/arena.cs                                   redesenha o acampamento e a arena
//   dotnet run jogo/arena.cs -- ataques.json respostas.json    processa os ataques e grava as respostas
//
// Rode sempre na raiz do repositório. Para testar: ARENA_DADOS="20,1,7" marca os dados e ARENA_HORA=18 finge a hora.
#:property PublishAot=false

using System.Security.Cryptography;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.RegularExpressions;

const string Dono = "Azincourt-tech";
const string ArquivoEstado = "jogo/estado.json";
const string ArquivoReadme = "README.md";
const string PastaTurno = "arte/turno";
const int MinutosDeDescanso = 60;

var json = new JsonSerializerOptions(JsonSerializerDefaults.Web)
{
    WriteIndented = true,
    Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
};

Chefe[] chefes =
[
    new("Null Errante", "Aparece onde ninguém checou.", 60, Sprites.Fantasma,
        "5,5,# 10,5,# 9,0,o 9,1,o 10,2,o 9,3,o",
        "4,7,b 11,7,b 3,9,o 4,10,o 3,11,o 4,12,o 12,8,o 11,9,o 12,10,o"),
    new("Deploy de Sexta", "Subiu às 17h58. Ninguém sabe desfazer.", 80, Sprites.Caveira,
        "4,4,# 11,4,# 9,0,o 9,1,o 10,2,o 9,3,o",
        "3,5,b 12,5,b 4,1,o 5,2,o 4,3,o 12,8,o 11,9,o 5,11,o 5,12,o"),
    new("Bug de Produção", "Na minha máquina ele não existe.", 100, Sprites.Besouro,
        "5,8,o 4,9,o 5,10,o 4,11,o 0,8,. 1,8,. 2,8,.",
        "6,4,b 9,4,b 10,7,o 11,8,o 10,9,o 11,10,o 15,12,. 14,14,. 13,14,. 2,0,. 3,1,.")
];

// Guardam os troncos da fogueira até alguém de verdade atacar
string[] companheiros = ["Bardo", "Ladina", "Druida"];

var agora = DateTimeOffset.UtcNow;
var hora = int.TryParse(Environment.GetEnvironmentVariable("ARENA_HORA"), out var horaMarcada)
    ? horaMarcada
    : agora.ToOffset(TimeSpan.FromHours(-3)).Hour; // Brasília, sem horário de verão
var (periodo, saudacao) = hora switch
{
    >= 5 and < 8 => ("amanhecer", "Amanhece no acampamento"),
    >= 8 and < 17 => ("dia", "É dia no acampamento"),
    >= 17 and < 19 => ("entardecer", "Entardece no acampamento"),
    _ => ("noite", "É noite no acampamento")
};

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

        respostas.Add(new(ataque.Number, Atacar(ataque.Author.Login)));
        estado.Processadas.Add(ataque.Number);
    }

    if (respostas.Count > 0)
        estado.Turno++;
    estado.Processadas = estado.Processadas.TakeLast(200).ToList();
    Gravar(args[1], JsonSerializer.Serialize(respostas, json));
    Console.WriteLine($"{respostas.Count} ataque(s) processado(s).");
}

Gravar(ArquivoEstado, JsonSerializer.Serialize(estado, json) + "\n");

// O nome dos arquivos muda junto com o conteúdo, para o cache de imagens do GitHub não mostrar uma arte antiga.
Directory.CreateDirectory(PastaTurno);
foreach (var antigo in Directory.GetFiles(PastaTurno, "*.svg"))
    File.Delete(antigo);
var acampamento = $"{PastaTurno}/acampamento-{estado.Turno}-{periodo}.svg";
var arena = $"{PastaTurno}/arena-{estado.Turno}.svg";
Gravar(acampamento, DesenharAcampamento());
Gravar(arena, DesenharArena());

var readme = File.ReadAllText(ArquivoReadme).ReplaceLineEndings("\n");
readme = Trocar(readme, "acampamento", acampamento, DescreverAcampamento());
readme = Trocar(readme, "arena", arena, DescreverArena());
Gravar(ArquivoReadme, readme);
return;

string Atacar(string login)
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

    // Quem ataca ganha um lugar na fogueira; o dono já está lá
    if (!string.Equals(login, Dono, StringComparison.OrdinalIgnoreCase))
        estado.Visitantes = estado.Visitantes.Where(v => v != login).Prepend(login).Take(3).ToList();

    var derrotou = estado.Vida == 0;
    estado.UltimoGolpe = new(login, dado, dano, chefe.Nome, derrotou);

    var texto = dado switch
    {
        1 => $"🎲 **1.** Falha crítica: você tropeça na própria capa, e o {chefe.Nome} recupera 5 de vida.",
        20 => $"🎲 **20!** Acerto crítico: {dano} de dano no {chefe.Nome}.",
        _ => $"🎲 **{dado}.** Você acerta o {chefe.Nome} e causa {dano} de dano."
    };
    const string Convite = "Seu lugar na fogueira está guardado. Veja no [perfil](https://github.com/Azincourt-tech).";

    if (!derrotou)
        return $"{texto}\n\nRestam {estado.Vida} de {chefe.Vida} de vida. {Convite}";

    estado.Derrotados++;
    estado.Chefe = (estado.Chefe + 1) % chefes.Length;
    var proximo = chefes[estado.Chefe];
    estado.Vida = proximo.Vida;
    return $"{texto}\n\n**O golpe final foi seu!** O {chefe.Nome} virou troféu, e o {proximo.Nome} entrou na arena. {Convite}";
}

static string Trocar(string readme, string marcador, string arquivo, string alt)
{
    var padrao = new Regex($"(<!-- {marcador}:inicio -->\\n).*?(<!-- {marcador}:fim -->)", RegexOptions.Singleline);
    if (!padrao.IsMatch(readme))
        throw new InvalidOperationException($"O README não tem os marcadores {marcador}:inicio e {marcador}:fim.");

    // Dentro de <picture>, o GitHub não transforma a imagem em link
    var bloco = $"<p><picture><source media=\"(prefers-color-scheme: dark)\" srcset=\"{arquivo}\"><img src=\"{arquivo}\" alt=\"{E(alt)}\" width=\"100%\"></picture></p>\n";
    return padrao.Replace(readme, m => m.Groups[1].Value + bloco + m.Groups[2].Value, 1);
}

// Os visitantes mais recentes ficam perto do fogo; os companheiros completam os lugares
List<string> NaFogueira() => estado.Visitantes.Concat(companheiros).Take(3).ToList();

string DescreverAcampamento()
{
    var alt = "Willian da Silva Almeida. Classe: full stack (.NET e Vue.js). Nível: 5 anos criando SaaS. "
        + $"Missão: terminar o Component Gallery. “Puxe um tronco e sente. O que você quer saber?” {saudacao}.";
    return $"{alt} Na fogueira: {string.Join(", ", NaFogueira())}.";
}

string DescreverArena()
{
    var chefe = chefes[estado.Chefe];
    var alt = $"O {chefe.Nome} está com {estado.Vida} de {chefe.Vida} de vida. {Placar()}. {Legenda()}";
    return Ranking().Aggregate(alt, (texto, j) => $"{texto} {j.Key}: {j.Value.Dano} de dano.");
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
    { Derrotou: true } g => $"{Curto(g.Login, 18)} derrubou o {g.Chefe}!",
    { Dado: 1 } g => $"{Curto(g.Login, 18)} tirou 1 e tropeçou na capa.",
    { Dado: 20 } g => $"{Curto(g.Login, 18)} tirou 20: {g.Dano} de dano!",
    var g => $"{Curto(g.Login, 18)} causou {g.Dano} de dano."
};

string DesenharAcampamento()
{
    // Mesmas medidas de arte/acampamento.mjs: pixel de 4, chão na linha 74, troncos nestas colunas
    const int Lado = 4, Chao = 74;
    int[] troncos = [146, 128, 110];
    int[] alturaDoNome = [178, 196, 214];
    string[] capas = ["#8a3b2a", "#6f7f4a", "#8d8072"];
    string[] mangas = ["#a8503c", "#879a5c", "#a8998a"];

    var nomes = NaFogueira();
    var svg = new StringBuilder();
    for (var i = 0; i < nomes.Count; i++)
    {
        var (x, topo) = (troncos[i] * Lado, (Chao - 17) * Lado);
        var centro = x + 6 * Lado;
        svg.Append($"<g shape-rendering=\"crispEdges\">{Pixels(Sprites.Visitante, Lado, x, topo, new() { ['C'] = capas[i], ['c'] = mangas[i], ['D'] = "#1a140f", ['E'] = "#f3e9dc", ['P'] = "#4d4137", ['B'] = "#2b221b", ['M'] = "#cdbda8" })}");
        svg.Append($"<rect x=\"{centro - 1}\" y=\"{alturaDoNome[i] + 5}\" width=\"2\" height=\"{topo - alturaDoNome[i] - 7}\" class=\"apagado\"/></g>");
        svg.Append($"<text x=\"{centro}\" y=\"{alturaDoNome[i]}\" font-size=\"16\" font-weight=\"700\" text-anchor=\"middle\" class=\"{(i < estado.Visitantes.Count ? "tinta" : "apagado")}\">{E(Curto(nomes[i], 14))}</text>");
    }
    return File.ReadAllText($"arte/moldes/acampamento-{periodo}.svg").Replace("<!--visitantes-->", svg.ToString());
}

string DesenharArena()
{
    var chefe = chefes[estado.Chefe];
    var ranking = Ranking();
    var barra = (int)Math.Round(400.0 * estado.Vida / chefe.Vida);
    var critico = estado.Vida * 4 <= chefe.Vida;
    var sprite = critico ? Marcar(chefe.Sprite, $"{chefe.Ferido} {chefe.Critico}")
        : estado.Vida * 2 <= chefe.Vida ? Marcar(chefe.Sprite, chefe.Ferido)
        : chefe.Sprite;

    // O último golpe aparece sobre o chefe, se foi nele
    var golpe = estado.UltimoGolpe is { Derrotou: false } g ? (g.Dado == 1 ? "+5" : $"-{g.Dano}") : "";

    var paineis = new StringBuilder();
    var y = 216;
    if (ranking.Count > 0)
    {
        paineis.Append($"<rect x=\"16\" y=\"{y}\" width=\"608\" height=\"{46 + 34 * ranking.Count}\" rx=\"4\" fill=\"#1f1913\"/>");
        paineis.Append($"<text x=\"32\" y=\"{y + 28}\" font-size=\"16\" font-weight=\"700\" class=\"brasa\">Heróis da arena</text>");
        paineis.Append($"<text x=\"608\" y=\"{y + 28}\" font-size=\"15\" text-anchor=\"end\" class=\"apagado\">{Placar()}</text>");
        string[] medalhas = ["#ffba3b", "#cdbda8", "#c4621a"];
        for (var i = 0; i < ranking.Count; i++)
        {
            var (login, j) = ranking[i];
            var linha = y + 62 + 34 * i;
            paineis.Append($"<path shape-rendering=\"crispEdges\" d=\"M35 {linha - 17}h15v3h3v15h-3v3h-15v-3h-3v-15h3z\" fill=\"{(i < 3 ? medalhas[i] : "#4d4137")}\"/>");
            paineis.Append($"<text x=\"42.5\" y=\"{linha - 1}\" font-size=\"14\" font-weight=\"700\" text-anchor=\"middle\"{(i < 3 ? " class=\"escuro\"" : "")}>{i + 1}</text>");
            paineis.Append($"<text x=\"66\" y=\"{linha}\" font-size=\"17\">{E(Curto(login, 28))}</text>");
            paineis.Append($"<text x=\"608\" y=\"{linha}\" font-size=\"17\" text-anchor=\"end\">{j.Dano} de dano</text>");
        }
        y += 56 + 34 * ranking.Count;
    }

    // Prateleira de troféus: quem ainda não caiu aparece só como sombra
    paineis.Append($"<rect x=\"16\" y=\"{y}\" width=\"608\" height=\"76\" rx=\"4\" fill=\"#1f1913\"/>");
    for (var i = 0; i < chefes.Length; i++)
    {
        var quedas = estado.Derrotados / chefes.Length + (i < estado.Derrotados % chefes.Length ? 1 : 0);
        var x = 30 + 202 * i;
        paineis.Append($"<g shape-rendering=\"crispEdges\">{Pixels(chefes[i].Sprite, 2, x + 4, y + 16, quedas > 0 ? Cores.Chefe : Cores.Sombra)}");
        paineis.Append($"<rect x=\"{x - 2}\" y=\"{y + 48}\" width=\"44\" height=\"6\" fill=\"#7a5d42\"/><rect x=\"{x + 2}\" y=\"{y + 54}\" width=\"36\" height=\"4\" fill=\"#5a4431\"/></g>");
        var nome = quedas > 0 || i == estado.Chefe ? chefes[i].Nome : "???";
        var situacao = i == estado.Chefe ? (quedas > 0 ? $"voltou, caiu {quedas}x" : "na arena") : quedas > 0 ? $"caiu {quedas}x" : "à espreita";
        paineis.Append($"<text x=\"{x + 50}\" y=\"{y + 34}\" font-size=\"14\" font-weight=\"700\">{E(nome)}</text><text x=\"{x + 50}\" y=\"{y + 54}\" font-size=\"13.5\" class=\"apagado\">{situacao}</text>");
    }
    var altura = y + 92;

    return $$$"""
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 {{{altura}}}" role="img" aria-label="O {{{E(chefe.Nome)}}}: {{{estado.Vida}}} de {{{chefe.Vida}}} de vida">
        <style>
        text{font-family:ui-monospace,SFMono-Regular,Consolas,Menlo,monospace;fill:#f3e9dc}
        .apagado{fill:#a8998a}.brasa{fill:#f48c06}.escuro{fill:#17130f}
        .chefe{animation:{{{(critico ? "treme .24s steps(1) infinite" : "flutua 3s ease-in-out infinite")}}}}
        .acertou{animation:acertou .24s steps(1) .8s 3}
        .golpe{opacity:0;animation:golpe 2s ease-out .8s}
        .sombra{animation:sombra 3s ease-in-out infinite;transform-origin:100px 194px}
        .dado{animation:gira 6s ease-in-out infinite;transform-origin:588px 58px}
        @keyframes flutua{50%{transform:translateY(-8px)}}
        @keyframes treme{0%{transform:translate(-2px,0)}25%{transform:translate(2px,-2px)}50%{transform:translate(-2px,-2px)}75%{transform:translate(2px,0)}}
        @keyframes acertou{0%{opacity:.35}50%{opacity:1}}
        @keyframes golpe{0%{opacity:0}12%{opacity:1}70%{opacity:1}100%{opacity:0;transform:translateY(-30px)}}
        @keyframes sombra{50%{transform:scaleX(.86)}}
        @keyframes gira{0%,86%{transform:rotate(0)}93%{transform:rotate(200deg)}100%{transform:rotate(360deg)}}
        @media (prefers-reduced-motion:reduce){*{animation:none!important}}
        </style>
        <rect x=".5" y=".5" width="639" height="{{{altura - 1}}}" rx="8" fill="#17130f" stroke="#33291f"/>
        <ellipse class="sombra" cx="100" cy="194" rx="54" ry="6" fill="#0c0a08"/>
        <g class="{{{(golpe == "" ? "" : "acertou")}}}"><g class="chefe" shape-rendering="crispEdges">{{{Pixels(sprite, 8, 36, 44, Cores.Chefe)}}}</g></g>
        <text x="164" y="52" font-size="24" font-weight="700" text-anchor="middle" class="golpe brasa">{{{golpe}}}</text>
        <text x="200" y="60" font-size="25" font-weight="700">O {{{E(chefe.Nome)}}}</text>
        <text x="200" y="88" font-size="15" class="apagado">{{{E(chefe.Frase)}}}</text>
        <rect x="200" y="108" width="400" height="20" rx="2" fill="#33291f"/>
        <rect x="200" y="108" width="{{{barra}}}" height="20" rx="2" fill="{{{(critico ? "#d1432a" : "#f48c06")}}}"/>
        <text x="200" y="154" font-size="16">{{{estado.Vida}}} de {{{chefe.Vida}}} de vida</text>
        <text x="200" y="186" font-size="15.5" class="apagado">{{{E(Legenda())}}}</text>
        {{{paineis}}}
        <g class="dado"><path d="M588 28l26 15v30l-26 15-26-15V43z" fill="#221b15" stroke="#f48c06" stroke-width="2"/><path d="M588 40l17 28h-34zM588 28v12M614 43l-9 25M562 43l9 25M588 88l17-20M588 88l-17-20" fill="none" stroke="#f48c06" stroke-opacity=".45"/><text x="588" y="64" font-size="16" font-weight="700" text-anchor="middle">{{{(estado.UltimoGolpe is null ? "?" : estado.UltimoGolpe.Dado.ToString())}}}</text></g>
        </svg>

        """;
}

static string E(string texto) => texto.Replace("&", "&amp;").Replace("<", "&lt;").Replace("\"", "&quot;");

static string Curto(string texto, int limite) => texto.Length > limite ? texto[..(limite - 1)] + "…" : texto;

// Troca pixels do sprite: "x,y,cor" separados por espaço
static string[] Marcar(string[] sprite, string marcas)
{
    var grade = sprite.Select(l => l.ToCharArray()).ToArray();
    foreach (var marca in marcas.Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(m => m.Split(',')))
        grade[int.Parse(marca[1])][int.Parse(marca[0])] = marca[2][0];
    return grade.Select(l => new string(l)).ToArray();
}

static string Pixels(string[] linhas, int lado, int x0, int y0, Dictionary<char, string> cores)
{
    var svg = new StringBuilder();
    for (var y = 0; y < linhas.Length; y++)
    {
        for (var x = 0; x < linhas[y].Length;)
        {
            var fim = x;
            while (fim < linhas[y].Length && linhas[y][fim] == linhas[y][x]) fim++;
            if (cores.TryGetValue(linhas[y][x], out var cor))
                svg.Append($"<rect x=\"{x0 + x * lado}\" y=\"{y0 + y * lado}\" width=\"{(fim - x) * lado}\" height=\"{lado}\" fill=\"{cor}\"/>");
            x = fim;
        }
    }
    return svg.ToString();
}

static void Gravar(string caminho, string conteudo) =>
    File.WriteAllText(caminho, conteudo.ReplaceLineEndings("\n"), new UTF8Encoding(false));

// Ferido entra com metade da vida; Critico se soma a ele com um quarto
record Chefe(string Nome, string Frase, int Vida, string[] Sprite, string Ferido, string Critico);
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
    public List<string> Visitantes { get; set; } = [];
    public Dictionary<string, Jogador> Jogadores { get; set; } = [];
    public List<int> Processadas { get; set; } = [];
}

static class Cores
{
    public static readonly Dictionary<char, string> Chefe = new() { ['#'] = "#e9dcc9", ['+'] = "#c2ad93", ['o'] = "#17130f", ['b'] = "#f48c06" };
    public static readonly Dictionary<char, string> Sombra = new() { ['#'] = "#33291f", ['+'] = "#33291f" };
}

static class Sprites
{
    // Os chefes são simétricos: só a metade esquerda é desenhada
    static string[] Espelhar(params string[] metade) => metade.Select(l => l + new string(l.Reverse().ToArray())).ToArray();

    public static readonly string[] Fantasma = Espelhar(
        "......##", "....####", "...#####", "..######", "..######", "..##oo##", "..##oo##", "..##oo##",
        "..######", "..#####o", "..#####o", "..######", "..#####+", "..####++", "..##.+++", "..#...++");

    public static readonly string[] Caveira = Espelhar(
        "....####", "..######", ".#######", ".#######", ".#ooo###", ".#ooo###", ".#ooo###", ".######o",
        "..+####o", "...+####", "...#####", "...#o#o#", "...#o#o#", "...+++++", "....++++", "........");

    public static readonly string[] Besouro = Espelhar(
        "..#.....", "...#....", "....#.##", ".....###", ".#...#o#", "..#.####", "...####o", "...#+##o",
        "#####+#o", "..##+##o", "..###+#o", ".##+###o", "#..####o", "...+###o", "..#.+##o", ".#....++");

    // Visitante sentado, virado para a fogueira, com uma caneca
    public static readonly string[] Visitante =
    [
        "....CCCC......", "...CCCCCCC....", "..CCCCCCCCC...", "..CCCCDDDDC...", "..CCCCDEDED...", "..CCCCDDDDD...",
        "...CCCCDDD....", "..CCCCCCCC....", ".CCCCCCCCCC...", ".CCCCCCCCCC...", ".CCCCCCCccc.MM", ".CCCCCCCccccMM",
        ".CCCCCC.......", ".CCCCCPPPPPP..", ".CCCCPPPPPPP..", "..........PP..", "..........PP..", "..........BBB."
    ];
}
