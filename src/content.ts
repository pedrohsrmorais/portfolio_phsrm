export type Lang = "en" | "pt";

export const contact = {
  email: "pedrinhu.moraes@gmail.com",
  phoneDisplay: "+55 51 99682-3786",
  whatsapp: "https://wa.me/5551996823786",
  linkedin: "https://www.linkedin.com/in/pedro-henrique-morais-56008b204/",
  github: "https://github.com/pedrohsrmorais",
  site: "https://www.portifolio-schwanck.com.br",
};

export type Role = {
  start: string;
  end: string;
  current?: boolean;
  title: string;
  company: string;
  summary: string;
  bullets: string[];
  tech: string[];
};

export type Project = {
  id: "crm" | "olive" | "spectro" | "thermo" | "dashboard" | "productivity";
  title: string;
  kind: string;
  description: string;
  tech: string[];
};

export type Element = {
  sym: string;
  name: string;
  group: GroupId;
  usedAt: string;
};

export type GroupId = "lang" | "front" | "back" | "data" | "chem" | "ai";

type Content = {
  meta: { title: string; description: string };
  nav: { about: string; experience: string; projects: string; stack: string; contact: string; cv: string; menu: string; close: string; language: string };
  hero: {
    first: string;
    last: string;
    lead: string;
    ctaPrimary: string;
    ctaSecondary: string;
    axis: string;
    readoutPeak: string;
    place: string;
    current: string;
    chartLabel: string;
  };
  about: {
    heading: string;
    paragraphs: string[];
    facts: { label: string; value: string }[];
    educationHeading: string;
    education: { degree: string; school: string }[];
  };
  experience: { heading: string; intro: string; present: string; showMore: string; showLess: string; techLabel: string; roles: Role[] };
  projects: { heading: string; intro: string; compound: string; of: string; elementsLabel: string; scrollHint: string; dragHint: string; projects: Project[] };
  stack: {
    heading: string;
    intro: string;
    groups: Record<GroupId, string>;
    usedAtLabel: string;
    hint: string;
    elements: Element[];
  };
  contactSection: {
    heading: string;
    lead: string;
    channels: { email: string; whatsapp: string; linkedin: string; github: string };
    copy: string;
    copied: string;
    form: {
      heading: string;
      name: string;
      email: string;
      interest: string;
      interestOptions: string[];
      message: string;
      messagePlaceholder: string;
      send: string;
      sending: string;
      sent: string;
      error: string;
    };
    footer: string;
  };
  resume: {
    title: string;
    summaryHeading: string;
    summary: string;
    experienceHeading: string;
    educationHeading: string;
    skillsHeading: string;
    skills: { label: string; items: string }[];
    projectsHeading: string;
  };
};

const elementsUsedAt = (lang: Lang) => {
  const en = lang === "en";
  const phx = "Phx Consulting";
  const alf = "Alfaiate Tech";
  const laq = en ? "LAQUIA Laboratory" : "Laboratório LAQUIA";
  const nsi = "NSI UFRGS";
  const proj = (p: string) => (en ? `Project: ${p}` : `Projeto: ${p}`);
  return { phx, alf, laq, nsi, proj };
};

const elements = (lang: Lang): Element[] => {
  const { phx, alf, laq, nsi, proj } = elementsUsedAt(lang);
  const en = lang === "en";
  return [
    { sym: "Py", name: "Python", group: "lang", usedAt: `${phx}, ${alf}, ${laq}` },
    { sym: "Ts", name: "TypeScript", group: "lang", usedAt: `${phx}, ${proj(en ? "Productivity app" : "App de produtividade")}` },
    { sym: "Js", name: "JavaScript", group: "lang", usedAt: `${phx}, ${alf}, ${nsi}` },
    { sym: "Sq", name: "SQL", group: "lang", usedAt: `${phx}, ${alf}` },
    { sym: "Ph", name: "PHP", group: "lang", usedAt: `${phx}, ${nsi}` },

    { sym: "Re", name: "React", group: "front", usedAt: `${phx}, ${alf}, ${nsi}` },
    { sym: "Rn", name: "React Native", group: "front", usedAt: proj(en ? "Spectroscopy app, Thermodynamics lab" : "App de espectroscopia, Lab de termodinâmica") },
    { sym: "Ex", name: "Expo", group: "front", usedAt: proj(en ? "Spectroscopy app" : "App de espectroscopia") },

    { sym: "No", name: "Node.js", group: "back", usedAt: `${phx}, ${alf}` },
    { sym: "Ap", name: en ? "REST APIs" : "APIs REST", group: "back", usedAt: `${phx}, ${alf}` },
    { sym: "Rd", name: "Redis", group: "back", usedAt: phx },
    { sym: "Bq", name: "BullMQ", group: "back", usedAt: phx },
    { sym: "Sb", name: "Supabase", group: "back", usedAt: phx },
    { sym: "My", name: "MySQL", group: "back", usedAt: proj("CRM, " + (en ? "Productivity app" : "App de produtividade")) },
    { sym: "Fb", name: "Firebase", group: "back", usedAt: proj(en ? "Thermodynamics lab" : "Lab de termodinâmica") },

    { sym: "Pd", name: "Pandas", group: "data", usedAt: laq },
    { sym: "Np", name: "NumPy", group: "data", usedAt: laq },
    { sym: "Sk", name: "scikit-learn", group: "data", usedAt: `${laq}, ${proj(en ? "Spectroscopy app" : "App de espectroscopia")}` },
    { sym: "Tf", name: "TensorFlow.js", group: "data", usedAt: proj(en ? "Spectroscopy app" : "App de espectroscopia") },
    { sym: "Bi", name: "Power BI", group: "data", usedAt: en ? "Automated dashboards" : "Dashboards automatizados" },

    { sym: "Pc", name: "PCA-DA", group: "chem", usedAt: laq },
    { sym: "Pl", name: "PLS-DA", group: "chem", usedAt: `${laq}, ${proj(en ? "Spectroscopy app" : "App de espectroscopia")}` },
    { sym: "Is", name: "iSPA-PLS", group: "chem", usedAt: laq },
    { sym: "Nn", name: en ? "Neural networks" : "Redes neurais", group: "chem", usedAt: proj(en ? "Spectroscopy app" : "App de espectroscopia") },

    { sym: "Ag", name: en ? "AI agents" : "Agentes de IA", group: "ai", usedAt: `${phx}, ${alf}` },
    { sym: "Ll", name: en ? "LLM APIs" : "APIs de LLM", group: "ai", usedAt: `${phx}, ${alf}, ${proj("CRM")}` },
    { sym: "Wa", name: "WhatsApp / Meta API", group: "ai", usedAt: `${phx}, ${alf}` },
    { sym: "Rp", name: en ? "RPA workers" : "Workers de RPA", group: "ai", usedAt: phx },
    { sym: "Wf", name: en ? "Workflow automation" : "Automação de fluxos", group: "ai", usedAt: `${phx}, ${alf}` },
  ];
};

const en: Content = {
  meta: {
    title: "Pedro Schwanck · Software Engineer",
    description:
      "Pedro Schwanck is a software engineer in Porto Alegre, Brazil, building AI agents, automation workers, full-stack products and applied machine learning.",
  },
  nav: { about: "About", experience: "Experience", projects: "Projects", stack: "Stack", contact: "Contact", cv: "Download CV", menu: "Menu", close: "Close", language: "Language" },
  hero: {
    first: "Pedro",
    last: "Schwanck",
    lead:
      "Software engineer building AI agents, automation workers and data products. I trained as an analytical chemist, so I measure before I optimize.",
    ctaPrimary: "See my work",
    ctaSecondary: "Get in touch",
    axis: "Wavenumber (cm⁻¹)",
    readoutPeak: "Peak",
    place: "Porto Alegre, Brazil",
    current: "RPA Developer at Phx Consulting",
    chartLabel: "A spectrum whose peaks are the main skills: Python, Node.js, React, TypeScript, SQL, AI agents, RPA, machine learning and chemometrics.",
  },
  about: {
    heading: "From the lab bench to production",
    paragraphs: [
      "I'm a mid-level software engineer. At Phx Consulting I build RPA workers and autonomous AI agents that take over work analysts used to do by hand: logging into platforms, reading and editing data, moving it between systems and reporting back over WhatsApp.",
      "Before software I studied chemistry, and analytical chemistry shaped how I engineer. Calibrate, measure, model, validate. I apply the same loop to full-stack products in Python, Node.js, React and TypeScript, to data pipelines and Power BI dashboards, and to machine-learning models that have to hold up outside the notebook.",
    ],
    facts: [
      { label: "Based in", value: "Porto Alegre, Brazil" },
      { label: "Works", value: "Remote or hybrid" },
      { label: "Languages", value: "Portuguese, English" },
      { label: "Writing code since", value: "2020" },
    ],
    educationHeading: "Education",
    education: [
      { degree: "M.Sc. in Analytical Chemistry", school: "UFRGS" },
      { degree: "B.Sc. in Computer Science", school: "UniRitter" },
      { degree: "B.Sc. in Chemistry", school: "UFRGS" },
    ],
  },
  experience: {
    heading: "Experience",
    intro: "Six years across automation, product engineering, research and consulting.",
    present: "Present",
    showMore: "Show details",
    showLess: "Hide details",
    techLabel: "Stack",
    roles: [
      {
        start: "2026",
        end: "",
        current: true,
        title: "RPA Developer",
        company: "Phx Consulting",
        summary: "Automation workers and AI agents that do analysts' repetitive work.",
        bullets: [
          "Mapped how web platforms exchange requests and built automation workers that read, edit, process and integrate data across them, including login flows and anti-bot challenges.",
          "Delivered automation projects aimed at operational efficiency and ROI, using autonomous AI agents connected to WhatsApp to carry out tasks traditionally done by analysts.",
          "Implemented AI routines for process self-management, assisted code generation, information analysis and actions inside integrated systems.",
        ],
        tech: ["Python", "Node.js", "React", "PHP", "SQL", "Redis", "BullMQ", "Supabase", "REST APIs", "AI/ML"],
      },
      {
        start: "2025",
        end: "2026",
        title: "Software Engineer",
        company: "Alfaiate Tech",
        summary: "A conversation hub for WhatsApp, email and webchat, with AI agents on top.",
        bullets: [
          "Built a platform that centralizes conversations from WhatsApp, email and webchat, improving response time and the efficiency of company–customer interactions.",
          "Created automation pipelines that removed manual tasks and streamlined workflows.",
          "Designed AI conversational agents that execute actions from user requests, increasing engagement and scalability.",
          "Ran data analyses and reports that supported product decisions and optimization.",
        ],
        tech: ["Python", "Node.js", "React", "REST APIs", "SQL", "AI/ML"],
      },
      {
        start: "2024",
        end: "2025",
        title: "Research Assistant",
        company: "LAQUIA Laboratory",
        summary: "Machine learning to detect adulterated extra virgin olive oil.",
        bullets: [
          "Developed machine-learning models to detect adulteration in extra virgin olive oil with Python, Pandas, NumPy and scikit-learn.",
          "Performed multivariate analysis with PCA-DA, PLS-DA, iSPA-PLS and machine learning for classification and quantitative modeling.",
          "Applied chemometric preprocessing techniques to improve model accuracy and reliability.",
        ],
        tech: ["Python", "Pandas", "NumPy", "scikit-learn", "PCA-DA", "PLS-DA", "iSPA-PLS"],
      },
      {
        start: "2022",
        end: "2023",
        title: "Software Developer",
        company: "Núcleo Setorial de Informática, UFRGS",
        summary: "A web platform for academic and research projects.",
        bullets: [
          "Designed and built a web platform with a PHP backend and a React frontend.",
          "Shipped new features, improved performance and maintained the site for academic and research projects.",
        ],
        tech: ["PHP", "React"],
      },
      {
        start: "2020",
        end: "2022",
        title: "Business Consultant",
        company: "Quimlabor Jr.",
        summary: "Churn prediction and client analytics for a junior consulting firm.",
        bullets: [
          "Provided commercial consulting to support client acquisition and retention strategies.",
          "Applied programming and data analysis to forecast customer churn and generate business insights.",
          "Built heatmaps and reports on client behavior to find opportunities and improve the experience.",
        ],
        tech: ["Data analysis", "Churn modeling"],
      },
    ],
  },
  projects: {
    heading: "Compounds I've synthesized",
    intro: "Each project is a compound made from elements of the table above. Scroll and watch each one form.",
    compound: "Compound",
    of: "of",
    elementsLabel: "Elements",
    scrollHint: "Scroll for the next reaction.",
    dragHint: "Drag the molecule to spin it.",
    projects: [
      {
        id: "crm",
        title: "AI-powered CRM platform",
        kind: "Product",
        description:
          "One inbox for every customer conversation. WhatsApp, email and webchat land in the same place, and AI agents answer, route and act on requests through the platform's APIs.",
        tech: ["Node.js", "React", "REST API", "OpenAI API", "Meta API", "MySQL"],
      },
      {
        id: "olive",
        title: "Olive oil quality classifier",
        kind: "Research",
        description:
          "Multivariate models that tell authentic extra virgin olive oil from adulterated samples. Built and validated with chemometric preprocessing, PCA-DA and iSPA-PLS.",
        tech: ["Python", "scikit-learn", "Pandas", "PCA-DA", "iSPA-PLS"],
      },
      {
        id: "spectro",
        title: "Spectroscopy calibration app",
        kind: "Mobile app",
        description:
          "A mobile tool for spectroscopic calibration and analytical data processing, with PLS-DA, random forests and neural networks running on the device through TensorFlow.js.",
        tech: ["React Native", "Expo", "Python", "TensorFlow.js", "scikit-learn", "PLS-DA"],
      },
      {
        id: "thermo",
        title: "Thermodynamics learning lab",
        kind: "Education",
        description:
          "An interactive study app for physical chemistry students, built around quizzes on thermodynamics and physical chemistry.",
        tech: ["React Native", "JavaScript", "Firebase"],
      },
      {
        id: "dashboard",
        title: "Automation and analytics dashboard",
        kind: "Data",
        description:
          "A web dashboard that pulls operational data from several APIs, automates the recurring reports and turns them into decisions, with Power BI for deeper analysis.",
        tech: ["React", "Node.js", "REST APIs", "Power BI"],
      },
      {
        id: "productivity",
        title: "Productivity web app",
        kind: "Product",
        description:
          "A full-stack app to plan, track and complete daily activities, with AI features built on the OpenAI API.",
        tech: ["React", "Node.js", "TypeScript", "MySQL", "OpenAI API"],
      },
    ],
  },
  stack: {
    heading: "The periodic table of my stack",
    intro: "Every tool I've used in production, research or a shipped project, grouped like elements. The projects further down are built from them.",
    groups: {
      lang: "Languages",
      front: "Frontend & mobile",
      back: "Backend & infrastructure",
      data: "Data & machine learning",
      chem: "Chemometrics",
      ai: "AI & automation",
    },
    usedAtLabel: "Used at",
    hint: "Select an element to see where I used it.",
    elements: elements("en"),
  },
  contactSection: {
    heading: "Got something worth automating?",
    lead: "Full-time roles, freelance projects or a problem you want a second pair of eyes on.",
    channels: { email: "Email", whatsapp: "WhatsApp", linkedin: "LinkedIn", github: "GitHub" },
    copy: "Copy email",
    copied: "Email copied",
    form: {
      heading: "Or send a message from here",
      name: "Your name",
      email: "Your email",
      interest: "What is it about?",
      interestOptions: ["A full-time role", "A freelance project", "AI agents or automation", "Data science or machine learning", "Something else"],
      message: "Message",
      messagePlaceholder: "A few lines about the role, project or problem.",
      send: "Send message",
      sending: "Sending…",
      sent: "Message sent. I'll get back to you soon.",
      error: "The message didn't go through. Try again or email me directly.",
    },
    footer: "Built with React and TypeScript. Deployed automatically on every push.",
  },
  resume: {
    title: "Software engineer working on AI agents, automation and applied machine learning",
    summaryHeading: "Summary",
    summary:
      "Mid-level software engineer with experience in full-stack development, data analysis and applied machine learning. Builds web platforms, automation pipelines, AI-driven solutions and automated Power BI dashboards. Strong background in statistical modeling and multivariate analysis (PCA-DA, PLS-DA, iSPA-PLS, RNN). Proficient in Python, Node.js, React, TypeScript, SQL and RESTful APIs.",
    experienceHeading: "Experience",
    educationHeading: "Education",
    skillsHeading: "Skills",
    skills: [
      { label: "Languages", items: "Python, TypeScript, JavaScript, SQL, PHP" },
      { label: "Engineering", items: "React, React Native, Node.js, REST APIs, Redis, BullMQ, Supabase, MySQL, Firebase" },
      { label: "Data & ML", items: "Pandas, NumPy, scikit-learn, TensorFlow.js, Power BI, PCA-DA, PLS-DA, iSPA-PLS, neural networks" },
      { label: "AI & automation", items: "AI agents, LLM APIs, WhatsApp / Meta API, RPA workers, workflow automation" },
    ],
    projectsHeading: "Selected projects",
  },
};

const pt: Content = {
  meta: {
    title: "Pedro Schwanck · Engenheiro de Software",
    description:
      "Pedro Schwanck é engenheiro de software em Porto Alegre, criando agentes de IA, workers de automação, produtos full-stack e machine learning aplicado.",
  },
  nav: { about: "Sobre", experience: "Experiência", projects: "Projetos", stack: "Stack", contact: "Contato", cv: "Baixar currículo", menu: "Menu", close: "Fechar", language: "Idioma" },
  hero: {
    first: "Pedro",
    last: "Schwanck",
    lead:
      "Engenheiro de software criando agentes de IA, workers de automação e produtos de dados. Me formei em química analítica, então eu meço antes de otimizar.",
    ctaPrimary: "Ver projetos",
    ctaSecondary: "Falar comigo",
    axis: "Número de onda (cm⁻¹)",
    readoutPeak: "Pico",
    place: "Porto Alegre, Brasil",
    current: "Desenvolvedor RPA na Phx Consulting",
    chartLabel: "Um espectro cujos picos são as principais habilidades: Python, Node.js, React, TypeScript, SQL, agentes de IA, RPA, machine learning e quimiometria.",
  },
  about: {
    heading: "Da bancada do laboratório para produção",
    paragraphs: [
      "Sou engenheiro de software pleno. Na Phx Consulting, crio workers de RPA e agentes de IA autônomos que assumem o trabalho que analistas faziam à mão: entrar em plataformas, ler e editar dados, levar esses dados de um sistema para outro e reportar tudo pelo WhatsApp.",
      "Antes do software estudei química, e a química analítica moldou meu jeito de fazer engenharia. Calibrar, medir, modelar, validar. Aplico o mesmo ciclo em produtos full-stack com Python, Node.js, React e TypeScript, em pipelines de dados e dashboards de Power BI e em modelos de machine learning que precisam funcionar fora do notebook.",
    ],
    facts: [
      { label: "Moro em", value: "Porto Alegre, Brasil" },
      { label: "Trabalho", value: "Remoto ou híbrido" },
      { label: "Idiomas", value: "Português, inglês" },
      { label: "Programando desde", value: "2020" },
    ],
    educationHeading: "Formação",
    education: [
      { degree: "Mestrado em Química Analítica", school: "UFRGS" },
      { degree: "Bacharelado em Ciência da Computação", school: "UniRitter" },
      { degree: "Bacharelado em Química", school: "UFRGS" },
    ],
  },
  experience: {
    heading: "Experiência",
    intro: "Seis anos entre automação, engenharia de produto, pesquisa e consultoria.",
    present: "Atual",
    showMore: "Ver detalhes",
    showLess: "Esconder detalhes",
    techLabel: "Stack",
    roles: [
      {
        start: "2026",
        end: "",
        current: true,
        title: "Desenvolvedor RPA",
        company: "Phx Consulting",
        summary: "Workers de automação e agentes de IA que fazem o trabalho repetitivo de analistas.",
        bullets: [
          "Mapeei as requisições de plataformas web e desenvolvi workers de automação que leem, editam, processam e integram dados entre elas, passando por logins e desafios anti-bot.",
          "Entreguei projetos de automação focados em eficiência operacional e ROI, com agentes de IA autônomos integrados ao WhatsApp executando tarefas tradicionalmente feitas por analistas.",
          "Implementei rotinas com IA para autogestão de processos, geração assistida de código, análise de informações e execução de ações em sistemas integrados.",
        ],
        tech: ["Python", "Node.js", "React", "PHP", "SQL", "Redis", "BullMQ", "Supabase", "APIs REST", "IA/ML"],
      },
      {
        start: "2025",
        end: "2026",
        title: "Engenheiro de Software",
        company: "Alfaiate Tech",
        summary: "Um hub de conversas para WhatsApp, e-mail e webchat, com agentes de IA.",
        bullets: [
          "Desenvolvi uma plataforma que centraliza conversas de WhatsApp, e-mail e webchat, melhorando o tempo de resposta e a eficiência da interação empresa–usuário.",
          "Criei pipelines de automação que eliminaram tarefas manuais e otimizaram fluxos de trabalho.",
          "Projetei agentes conversacionais com IA que executam ações a partir de comandos do usuário, aumentando engajamento e escalabilidade.",
          "Fiz análises de dados e relatórios para apoiar decisões e a otimização do produto.",
        ],
        tech: ["Python", "Node.js", "React", "APIs REST", "SQL", "IA/ML"],
      },
      {
        start: "2024",
        end: "2025",
        title: "Assistente de Pesquisa",
        company: "Laboratório LAQUIA",
        summary: "Machine learning para detectar adulteração em azeite extravirgem.",
        bullets: [
          "Desenvolvi modelos de machine learning para detectar adulteração em azeite de oliva extravirgem com Python, Pandas, NumPy e scikit-learn.",
          "Executei análises multivariadas com PCA-DA, PLS-DA, iSPA-PLS e machine learning para classificação e modelagem quantitativa.",
          "Apliquei técnicas de quimiometria e pré-processamento para aumentar a precisão e a confiabilidade dos modelos.",
        ],
        tech: ["Python", "Pandas", "NumPy", "scikit-learn", "PCA-DA", "PLS-DA", "iSPA-PLS"],
      },
      {
        start: "2022",
        end: "2023",
        title: "Desenvolvedor",
        company: "Núcleo Setorial de Informática, UFRGS",
        summary: "Uma plataforma web para projetos acadêmicos e de pesquisa.",
        bullets: [
          "Projetei e desenvolvi uma plataforma web com backend em PHP e frontend em React.",
          "Implementei funcionalidades, otimizei o desempenho e mantive o site para projetos acadêmicos e de pesquisa.",
        ],
        tech: ["PHP", "React"],
      },
      {
        start: "2020",
        end: "2022",
        title: "Consultor de Negócios",
        company: "Quimlabor Jr.",
        summary: "Previsão de churn e análise de clientes numa empresa júnior de consultoria.",
        bullets: [
          "Prestei consultoria comercial para apoiar estratégias de aquisição e retenção de clientes.",
          "Apliquei programação e análise de dados para prever churn e gerar insights de negócio.",
          "Desenvolvi heatmaps e relatórios sobre o comportamento dos clientes para encontrar oportunidades e melhorar a experiência.",
        ],
        tech: ["Análise de dados", "Modelagem de churn"],
      },
    ],
  },
  projects: {
    heading: "Compostos que sintetizei",
    intro: "Cada projeto é um composto feito com elementos da tabela acima. Role a página e veja cada um se formar.",
    compound: "Composto",
    of: "de",
    elementsLabel: "Elementos",
    scrollHint: "Role para a próxima reação.",
    dragHint: "Arraste a molécula para girar.",
    projects: [
      {
        id: "crm",
        title: "Plataforma de CRM com IA",
        kind: "Produto",
        description:
          "Uma caixa de entrada para todas as conversas com clientes. WhatsApp, e-mail e webchat chegam no mesmo lugar, e agentes de IA respondem, encaminham e executam pedidos pelas APIs da plataforma.",
        tech: ["Node.js", "React", "API REST", "OpenAI API", "Meta API", "MySQL"],
      },
      {
        id: "olive",
        title: "Classificador de qualidade de azeite",
        kind: "Pesquisa",
        description:
          "Modelos multivariados que separam azeite extravirgem autêntico de amostras adulteradas. Construídos e validados com pré-processamento quimiométrico, PCA-DA e iSPA-PLS.",
        tech: ["Python", "scikit-learn", "Pandas", "PCA-DA", "iSPA-PLS"],
      },
      {
        id: "spectro",
        title: "App de calibração espectroscópica",
        kind: "App mobile",
        description:
          "Uma ferramenta mobile para calibração espectroscópica e processamento de dados analíticos, com PLS-DA, random forest e redes neurais rodando no próprio aparelho via TensorFlow.js.",
        tech: ["React Native", "Expo", "Python", "TensorFlow.js", "scikit-learn", "PLS-DA"],
      },
      {
        id: "thermo",
        title: "Laboratório de termodinâmica",
        kind: "Educação",
        description:
          "Um app de estudo interativo para estudantes de físico-química, construído em torno de quizzes de termodinâmica e físico-química.",
        tech: ["React Native", "JavaScript", "Firebase"],
      },
      {
        id: "dashboard",
        title: "Dashboard de automação e análise",
        kind: "Dados",
        description:
          "Um dashboard web que reúne dados operacionais de várias APIs, automatiza os relatórios recorrentes e transforma tudo em decisão, com Power BI para análises mais profundas.",
        tech: ["React", "Node.js", "APIs REST", "Power BI"],
      },
      {
        id: "productivity",
        title: "App web de produtividade",
        kind: "Produto",
        description:
          "Um app full-stack para planejar, acompanhar e concluir atividades do dia, com recursos de IA construídos sobre a API da OpenAI.",
        tech: ["React", "Node.js", "TypeScript", "MySQL", "OpenAI API"],
      },
    ],
  },
  stack: {
    heading: "A tabela periódica da minha stack",
    intro: "Toda ferramenta que usei em produção, em pesquisa ou num projeto entregue, agrupada como elementos. Os projetos mais abaixo são feitos com elas.",
    groups: {
      lang: "Linguagens",
      front: "Frontend e mobile",
      back: "Backend e infraestrutura",
      data: "Dados e machine learning",
      chem: "Quimiometria",
      ai: "IA e automação",
    },
    usedAtLabel: "Onde usei",
    hint: "Escolha um elemento para ver onde eu usei.",
    elements: elements("pt"),
  },
  contactSection: {
    heading: "Tem algo que vale automatizar?",
    lead: "Vagas CLT ou PJ, projetos freelance ou um problema em que você quer uma segunda opinião.",
    channels: { email: "E-mail", whatsapp: "WhatsApp", linkedin: "LinkedIn", github: "GitHub" },
    copy: "Copiar e-mail",
    copied: "E-mail copiado",
    form: {
      heading: "Ou mande uma mensagem por aqui",
      name: "Seu nome",
      email: "Seu e-mail",
      interest: "Sobre o que é?",
      interestOptions: ["Uma vaga", "Um projeto freelance", "Agentes de IA ou automação", "Ciência de dados ou machine learning", "Outro assunto"],
      message: "Mensagem",
      messagePlaceholder: "Algumas linhas sobre a vaga, o projeto ou o problema.",
      send: "Enviar mensagem",
      sending: "Enviando…",
      sent: "Mensagem enviada. Respondo em breve.",
      error: "A mensagem não foi enviada. Tente de novo ou me mande um e-mail.",
    },
    footer: "Feito com React e TypeScript. Publicado automaticamente a cada push.",
  },
  resume: {
    title: "Engenheiro de software pleno com foco em agentes de IA, automação e machine learning aplicado",
    summaryHeading: "Resumo",
    summary:
      "Engenheiro de software pleno com experiência em desenvolvimento full-stack, análise de dados e machine learning aplicado. Constrói plataformas web, pipelines de automação, soluções com IA e dashboards automatizados em Power BI. Sólida formação em modelagem estatística e análise multivariada (PCA-DA, PLS-DA, iSPA-PLS, RNN). Proficiente em Python, Node.js, React, TypeScript, SQL e APIs RESTful.",
    experienceHeading: "Experiência",
    educationHeading: "Formação",
    skillsHeading: "Habilidades",
    skills: [
      { label: "Linguagens", items: "Python, TypeScript, JavaScript, SQL, PHP" },
      { label: "Engenharia", items: "React, React Native, Node.js, APIs REST, Redis, BullMQ, Supabase, MySQL, Firebase" },
      { label: "Dados e ML", items: "Pandas, NumPy, scikit-learn, TensorFlow.js, Power BI, PCA-DA, PLS-DA, iSPA-PLS, redes neurais" },
      { label: "IA e automação", items: "Agentes de IA, APIs de LLM, WhatsApp / Meta API, workers de RPA, automação de fluxos" },
    ],
    projectsHeading: "Projetos selecionados",
  },
};

export const content: Record<Lang, Content> = { en, pt };
export type { Content };
