from fpdf import FPDF

class PDF(FPDF):
    def header(self):
        # Fonte Arial bold 15
        self.set_font('Arial', 'B', 15)
        # Título
        self.cell(0, 10, 'Apresentação: Sistema Complet Pleno', 0, 1, 'C')
        # Quebra de linha
        self.ln(10)

    def footer(self):
        # Posição a 1.5 cm do fim
        self.set_y(-15)
        # Arial italic 8
        self.set_font('Arial', 'I', 8)
        # Número da página
        self.cell(0, 10, 'Pagina ' + str(self.page_no()) + '/{nb}', 0, 0, 'C')

    def chapter_title(self, label):
        # Arial 12
        self.set_font('Arial', 'B', 12)
        # Cor de fundo cinza claro
        self.set_fill_color(200, 220, 255)
        # Título
        self.cell(0, 6, f"  {label}", 0, 1, 'L', 1)
        # Quebra de linha
        self.ln(4)

    def chapter_body(self, body):
        # Times 12
        self.set_font('Times', '', 12)
        # Texto justificado
        self.multi_cell(0, 8, body)
        # Quebra de linha
        self.ln()

# Instancia o PDF
pdf = PDF()
pdf.alias_nb_pages()
pdf.add_page()

# Função para lidar com caracteres especiais (acentos)
def txt(texto):
    return texto.encode('latin-1', 'replace').decode('latin-1')

# --- CONTEÚDO DA APRESENTAÇÃO ---

# Título
pdf.set_font('Arial', 'B', 16)
pdf.cell(0, 10, txt('Complet Pleno: ERP Desktop Híbrido'), 0, 1, 'C')
pdf.ln(10)

# Seção 1: Resumo Executivo
pdf.chapter_title(txt('1. O "Elevator Pitch" (Resumo)'))
texto_resumo = txt(
    "O Complet Pleno é um sistema inteligente que transforma um notebook comum em uma central de comando empresarial.\n\n"
    "Ele une a beleza de um dashboard moderno com a força de um backend Python. "
    "É um sistema que não apenas registra dados, mas ajuda o gestor a pensar, com gráficos financeiros em tempo real e uma IA integrada que roda 100% offline.\n"
    "É robusto, seguro, sem mensalidades e totalmente proprietário."
)
pdf.chapter_body(texto_resumo)

# Seção 2: Definição Técnica
pdf.chapter_title(txt('2. Definição Técnica (Arquitetura)'))
texto_tecnico = txt(
    "O sistema é uma Aplicação Desktop Híbrida de Alta Performance com arquitetura desacoplada:\n\n"
    "- Frontend: Electron + TailwindCSS (Interface nativa, reativa e moderna).\n"
    "- Backend: Python + FastAPI (Processamento rápido e seguro).\n"
    "- Banco de Dados: SQLite Otimizado (Alta velocidade local).\n"
    "- Inteligência Artificial: GPT4All (Edge AI) com Lazy Loading.\n\n"
    "Diferencial: A integração de IA Local permite análise de dados sem depender de internet e sem custos de API, rodando liso até em hardware limitado."
)
pdf.chapter_body(texto_tecnico)

# Seção 3: Definição de Negócio
pdf.chapter_title(txt('3. Definição de Negócio (Valor)'))
texto_negocio = txt(
    "Uma solução All-in-One (Tudo em Um) focada em privacidade e autonomia.\n\n"
    "Ao contrário dos sistemas SaaS que cobram mensalidades e retêm dados, o Complet Pleno oferece gestão total — CRM, Financeiro, Produtos e SAC — rodando localmente.\n\n"
    "Traz o poder das grandes corporações para a palma da mão, sem latência e com custo operacional zero."
)
pdf.chapter_body(texto_negocio)

# Seção 4: Os 3 Pilares
pdf.chapter_title(txt('4. Os 3 Pilares do Sistema'))
texto_pilares = txt(
    "1. Arquitetura 'Cloud-Ready': Construído com Front e Back separados. Pronto para escalar para a nuvem (SaaS) a qualquer momento.\n\n"
    "2. IA Soberana e Privacidade: Dados sensíveis nunca saem da máquina. Privacidade nível militar garantida por rodar a IA localmente.\n\n"
    "3. UX Premium: Modo escuro, Glassmorphism e gráficos interativos. Uma ferramenta de trabalho que é agradável de usar."
)
pdf.chapter_body(texto_pilares)

# Salva o arquivo
nome_arquivo = "Apresentacao_CompletPleno.pdf"
pdf.output(nome_arquivo, 'F')

print(f"PDF criado com sucesso: {nome_arquivo}")
