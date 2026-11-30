import type { JournalRankBadge } from "@neoread/core";

interface EconJournalEntry {
  names: string[];
  econTop5?: boolean;
  finTop3?: boolean;
  utd24?: boolean;
  ft50?: boolean;
  abs?: "4*" | "4" | "3" | "2";
  fms?: "T1" | "T2";
  cnTop?: boolean;
  nsfc?: "A类" | "B类";
  cssci?: boolean;
}

const ECON_JOURNALS: EconJournalEntry[] = [
  // === Economics Top 5 ===
  {
    names: ["American Economic Review", "AER"],
    econTop5: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Quarterly Journal of Economics", "QJE"],
    econTop5: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Political Economy", "JPE"],
    econTop5: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Econometrica", "ECTA"],
    econTop5: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Review of Economic Studies", "REStud"],
    econTop5: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },

  // === Finance Top 3 (also UTD24 + FT50 + ABS 4*) ===
  {
    names: ["Journal of Finance", "JF"],
    finTop3: true,
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Financial Economics", "JFE"],
    finTop3: true,
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Review of Financial Studies", "RFS"],
    finTop3: true,
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },

  // === Remaining UTD24 Journals ===
  {
    names: ["Academy of Management Journal", "AMJ"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Academy of Management Review", "AMR"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Accounting Review", "TAR"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Administrative Science Quarterly", "ASQ"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Information Systems Research", "ISR"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["INFORMS Journal on Computing", "IJOC"],
    utd24: true,
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Accounting and Economics", "JAE"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Accounting Research", "JAR"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Consumer Research", "JCR"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of International Business Studies", "JIBS"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Marketing", "JM"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Marketing Research", "JMR"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Operations Management", "JOM"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Management Science", "MS"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Manufacturing & Service Operations Management", "MSOM", "M&SOM"],
    utd24: true,
    ft50: true,
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Marketing Science", "MktSci"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["MIS Quarterly", "MISQ", "Management Information Systems Quarterly"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Operations Research", "OR"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Organization Science", "OrgSci"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Production and Operations Management", "POM", "POMS"],
    utd24: true,
    ft50: true,
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Strategic Management Journal", "SMJ"],
    utd24: true,
    ft50: true,
    abs: "4*",
    fms: "T1",
  },

  // === Remaining FT50 Journals ===
  {
    names: ["Accounting, Organizations and Society", "AOS"],
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Contemporary Accounting Research", "CAR"],
    ft50: true,
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Entrepreneurship Theory and Practice", "ETP"],
    ft50: true,
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Harvard Business Review", "HBR"],
    ft50: true,
    abs: "3",
  },
  {
    names: ["Human Relations"],
    ft50: true,
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Human Resource Management", "HRM"],
    ft50: true,
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Applied Psychology", "JAP"],
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Business Ethics", "JBE"],
    ft50: true,
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Journal of Business Venturing", "JBV"],
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Consumer Psychology", "JCP"],
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Financial and Quantitative Analysis", "JFQA"],
    ft50: true,
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Management", "JMG"],
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Management Information Systems", "JMIS"],
    ft50: true,
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Management Studies", "JMS"],
    ft50: true,
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of the Academy of Marketing Science", "JAMS"],
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["MIT Sloan Management Review", "Sloan Management Review"],
    ft50: true,
    abs: "3",
  },
  {
    names: ["Organization Studies"],
    ft50: true,
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Organizational Behavior and Human Decision Processes", "OBHDP"],
    ft50: true,
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Research Policy", "RP"],
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Review of Accounting Studies", "RAST"],
    ft50: true,
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Review of Finance", "RF"],
    ft50: true,
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Strategic Entrepreneurship Journal", "SEJ"],
    ft50: true,
    abs: "4",
    fms: "T1",
  },

  // === Top Field Journals in Economics, Finance & Management (ABS 4* / 4 / 3 / 2) ===
  {
    names: ["Review of Economics and Statistics", "REStat"],
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of the European Economic Association", "JEEA"],
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Economic Journal", "EJ"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Monetary Economics", "JME"],
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Economic Theory", "JET"],
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Econometrics", "JoE"],
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["RAND Journal of Economics", "Bell Journal of Economics"],
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["International Economic Review", "IER"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of International Economics", "JIE"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Public Economics", "JPubE"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Labor Economics", "JOLE"],
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Development Economics", "JDE"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["American Economic Journal: Applied Economics", "AEJ: Applied Economics", "AEJ Applied"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["American Economic Journal: Economic Policy", "AEJ: Economic Policy", "AEJ Policy"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["American Economic Journal: Macroeconomics", "AEJ: Macroeconomics", "AEJ Macro"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["American Economic Journal: Microeconomics", "AEJ: Microeconomics", "AEJ Micro"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["American Economic Review: Insights", "AER: Insights"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Theoretical Economics", "TE"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Quantitative Economics", "QE"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Economic Literature", "JEL"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Economic Perspectives", "JEP"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Annual Review of Economics"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Annual Review of Financial Economics"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Brookings Papers on Economic Activity", "BPEA"],
    abs: "4",
  },
  {
    names: ["Journal of Human Resources", "JHR"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Urban Economics", "JUE"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Health Economics", "JHE"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Environmental Economics and Management", "JEEM"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Association of Environmental and Resource Economists", "JAERE", "Journal of the Association of Environmental and Resource Economists"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Money, Credit and Banking", "JMCB"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Financial Intermediation", "JFI"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Corporate Finance", "JCF"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Business & Economic Statistics", "JBES"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Applied Econometrics", "JAEcon"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Games and Economic Behavior", "GEB"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Journal of Economic Behavior & Organization", "JEBO"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Journal of Banking & Finance", "JBF"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Journal of Law and Economics", "JLE"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Journal of Law, Economics, and Organization", "JLEO"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Journal of Economic Growth", "JEG"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Journal of Economic Dynamics and Control", "JEDC"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Journal of Comparative Economics", "JCE"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["World Development"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Energy Economics"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Journal of Industrial Economics"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["International Journal of Industrial Organization", "IJIO"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["Regional Science and Urban Economics", "RSUE"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["Journal of Economic Geography"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Economic Geography"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Economics Letters"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["Oxford Bulletin of Economics and Statistics", "OBES"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["European Economic Review", "EER"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Canadian Journal of Economics", "CJE"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["Scandinavian Journal of Economics", "SJE"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["Economica"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["Economic Inquiry"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["Labour Economics"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["Journal of Population Economics"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["Demography"],
    abs: "4",
  },
  {
    names: ["European Journal of Operational Research", "EJOR"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Transportation Research Part B: Methodological", "Transportation Research Part B"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Transportation Science"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["International Journal of Operations & Production Management", "IJOPM"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["International Journal of Production Economics", "IJPE"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Omega", "Omega-International Journal of Management Science"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Decision Support Systems", "DSS"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Information & Management"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Journal of Product Innovation Management", "JPIM"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Technovation"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Technological Forecasting and Social Change", "TFSC"],
    abs: "3",
    fms: "T1",
  },
  {
    names: ["Journal of World Business", "JWB"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Business Research", "JBR"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["Small Business Economics", "SBE"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["Public Administration Review", "PAR"],
    abs: "4*",
    fms: "T1",
  },
  {
    names: ["Journal of Public Administration Research and Theory", "JPART"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of Policy Analysis and Management", "JPAM"],
    abs: "4",
    fms: "T1",
  },
  {
    names: ["Journal of International Money and Finance", "JIMF"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["Journal of Financial Markets", "JFM"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["Journal of Empirical Finance", "JEF"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["International Review of Financial Analysis", "IRFA"],
    abs: "3",
    fms: "T2",
  },
  {
    names: ["Pacific-Basin Finance Journal", "PBFJ"],
    abs: "2",
    fms: "T2",
  },
  {
    names: ["China Economic Review", "CER"],
    abs: "2",
    fms: "T1",
  },
  {
    names: ["Emerging Markets Review", "EMR"],
    abs: "2",
    fms: "T2",
  },
  {
    names: ["International Review of Economics & Finance", "IREF"],
    abs: "2",
    fms: "T2",
  },
  {
    names: ["Finance Research Letters", "FRL"],
    abs: "2",
    fms: "T2",
  },
  {
    names: ["Economic Modelling"],
    abs: "2",
    fms: "T2",
  },
  {
    names: ["Applied Economics"],
    abs: "2",
    fms: "T2",
  },
  {
    names: ["Structural Change and Economic Dynamics", "SCED"],
    abs: "2",
    fms: "T2",
  },
  {
    names: ["Journal of Asian Economics"],
    abs: "2",
    fms: "T2",
  },
  {
    names: ["China & World Economy"],
    abs: "2",
    fms: "T2",
  },

  // === Authoritative Chinese Econ / Mgmt Journals (CSSCI / NSFC / FMS) ===
  {
    names: ["经济研究", "Economic Research Journal"],
    cnTop: true,
    fms: "T1",
    cssci: true,
  },
  {
    names: ["管理世界", "Management World"],
    cnTop: true,
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["经济学(季刊)", "经济学（季刊）", "经济学季刊", "China Economic Quarterly"],
    cnTop: true,
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["管理科学学报", "Journal of Management Sciences in China"],
    cnTop: true,
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["中国社会科学", "Social Sciences in China"],
    cnTop: true,
    cssci: true,
  },
  {
    names: ["世界经济", "The Journal of World Economy", "Journal of World Economy"],
    fms: "T1",
    cssci: true,
  },
  {
    names: ["中国工业经济", "China Industrial Economics"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["金融研究", "Journal of Financial Research"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["数量经济技术经济研究", "Journal of Quantitative & Technological Economics"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["会计研究", "Accounting Research"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["科研管理", "Science Research Management"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["南开管理评论", "Nankai Business Review"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["中国农村经济", "Chinese Rural Economy"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["公共管理学报", "Journal of Public Management"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["系统工程理论与实践", "Systems Engineering-Theory & Practice"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["中国管理科学", "Chinese Journal of Management Science"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["管理工程学报", "Journal of Industrial Engineering and Engineering Management"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["科学学研究", "Studies in Science of Science"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["中国软科学", "China Soft Science"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["统计研究", "Statistical Research"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["农业经济问题", "Issues in Agricultural Economy"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["管理科学", "Journal of Management Science"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["管理评论", "Management Review"],
    nsfc: "A类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["预测", "Forecasting"],
    nsfc: "A类",
    fms: "T2",
    cssci: true,
  },
  {
    names: ["财贸经济", "Finance & Trade Economics"],
    fms: "T1",
    cssci: true,
  },
  {
    names: ["经济学动态", "Economic Perspectives"],
    fms: "T1",
    cssci: true,
  },
  {
    names: ["中国农村观察", "China Rural Survey"],
    fms: "T1",
    cssci: true,
  },
  {
    names: ["国际经济评论", "International Economic Review (CN)"],
    fms: "T1",
    cssci: true,
  },
  {
    names: ["国际金融研究", "Studies of International Finance"],
    nsfc: "B类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["经济科学", "Economic Science"],
    fms: "T1",
    cssci: true,
  },
  {
    names: ["财经研究", "Journal of Finance and Economics"],
    nsfc: "B类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["经济管理", "Business and Management Journal"],
    nsfc: "B类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["外国经济与管理", "Foreign Economics & Management"],
    nsfc: "B类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["研究与发展管理", "R&D Management (CN)"],
    nsfc: "B类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["科学学与科学技术管理", "Science of Science and Management of S.& T."],
    nsfc: "B类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["经济理论与经济管理", "Economic Theory and Business Management"],
    nsfc: "B类",
    fms: "T1",
    cssci: true,
  },
  {
    names: ["南开经济研究", "Nankai Economic Studies"],
    fms: "T2",
    cssci: true,
  },
  {
    names: ["经济评论", "Economic Review"],
    fms: "T2",
    cssci: true,
  },
  {
    names: ["世界经济文汇", "World Economic Papers"],
    fms: "T2",
    cssci: true,
  },
  {
    names: ["中国人口科学", "Chinese Journal of Population Science"],
    fms: "T1",
    cssci: true,
  },
  {
    names: ["人口研究", "Population Research"],
    cssci: true,
  },
  {
    names: ["社会学研究", "Sociological Studies"],
    cnTop: true,
    cssci: true,
  },
];

function normalizeJournalKey(raw: string): string {
  return raw
    .trim()
    .replace(/&amp;/gi, "&")
    .replace(/&#38;/g, "&")
    .replace(/^[《「『"']+|[》」』"']+$/g, "")
    .toLowerCase()
    .replace(/^the\s+/i, "")
    .replace(/\s*&\s*/g, " and ")
    .replace(/[（()）[\]:：,，.。·\-–—/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const INDEX = new Map<string, EconJournalEntry>();
for (const entry of ECON_JOURNALS) {
  for (const name of entry.names) {
    const key = normalizeJournalKey(name);
    if (key && !INDEX.has(key)) INDEX.set(key, entry);
  }
}

function entryToBadges(entry: EconJournalEntry): JournalRankBadge[] {
  const out: JournalRankBadge[] = [];
  if (entry.econTop5) {
    out.push({ key: "econ_top5", name: "Econ Top 5", value: "" });
  }
  if (entry.finTop3) {
    out.push({ key: "fin_top3", name: "Finance Top 3", value: "" });
  }
  if (entry.cnTop) {
    out.push({ key: "cn_top", name: "中文顶刊", value: "" });
  }
  if (entry.utd24) {
    out.push({ key: "utd24", name: "UTD24", value: "" });
  }
  if (entry.ft50) {
    out.push({ key: "ft50", name: "FT50", value: "" });
  }
  if (entry.abs) {
    out.push({ key: "abs", name: "ABS", value: entry.abs });
  }
  if (entry.nsfc) {
    out.push({ key: "nsfc", name: "基金委", value: entry.nsfc });
  }
  if (entry.fms) {
    out.push({ key: "fms", name: "FMS", value: entry.fms });
  }
  if (entry.cssci) {
    out.push({ key: "cssci", name: "CSSCI", value: "" });
  }
  return out;
}

/**
 * Match offline Economics & Management journal rankings and working paper series
 * without requiring any external API key.
 */
export function matchEconJournalBadges(venue: string): JournalRankBadge[] {
  const trimmed = venue.trim();
  if (!trimmed) return [];

  // 1. Preprint / Working paper series recognition
  if (/\bnber\b|national bureau of economic research/i.test(trimmed)) {
    return [{ key: "preprint", name: "NBER", value: "WP" }];
  }
  if (/\bcepr\b|centre for economic policy research/i.test(trimmed)) {
    return [{ key: "preprint", name: "CEPR", value: "DP" }];
  }
  if (/\biza\b|institute of labor economics/i.test(trimmed)) {
    return [{ key: "preprint", name: "IZA", value: "DP" }];
  }
  if (/\bssrn\b/i.test(trimmed)) {
    return [{ key: "preprint", name: "SSRN", value: "" }];
  }
  if (/^(?:working\s+paper|discussion\s+paper|工作论文)(?:\s|$)/i.test(trimmed)) {
    return [{ key: "preprint", name: "Working Paper", value: "" }];
  }

  // 2. Exact normalized dictionary match
  const key = normalizeJournalKey(trimmed);
  const direct = INDEX.get(key);
  if (direct) return entryToBadges(direct);

  // 3. Strip trailing volume/issue/year noise if venue came with extra metadata
  const stripped = normalizeJournalKey(
    trimmed.replace(/[,;(（]\s*(?:vol\.?|no\.?|\d{4}).*$/i, ""),
  );
  if (stripped && stripped !== key) {
    const fallback = INDEX.get(stripped);
    if (fallback) return entryToBadges(fallback);
  }

  return [];
}
