// Site data — sourced verbatim from namo507/namo507.github.io repo
window.SITE = {
  profile: {
    name: "Namit Shrivastava",
    avatarUrl: "/images/IMG_6432.jpg?v=20261026",
    pronouns: "he/him",
    // A *starred* run renders as the headline's italic serif accent word.
    headline: "Designing rigorous *measurement* systems for AI-enabled research.",
    eyebrow: "Survey Methodology · Data Science · Responsible AI",
    role: "Data Scientist II · Institute for Mind and Brain, USC",
    location: "San Diego, CA, USA",
    email: "namit507@gmail.com",
    phone: "(240) 476-8513",
    pdfUrl: "/files/namit-shrivastava-cv.pdf",
    siteUrl: "https://namo507.github.io",
    // Hero copy is the first layer of the page: two sentences, no more. The
    // detail lives one click down, in the cards and their overlays.
    summary:
      "I build measurement systems for research that has to hold up \u2014 right now an NIH-funded infant cohort at USC, where heart rate, behaviour, and clinical records fold into something a scientist can reason about. Before that: census tracts, transfer markets, and a million posts about electric cars.",
    typingWords: [
      "survey-aware AI systems",
      "geospatial measurement pipelines",
      "privacy-preserving research workflows",
      "reliable public-data infrastructure",
    ],
  },

  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/" },
    { label: "GitHub", url: "https://github.com/namo507" },
    { label: "Google Scholar", url: "https://scholar.google.com/citations?user=7bvTB-sAAAAJ&hl=en" },
    { label: "ORCID", url: "https://orcid.org/0009-0005-7920-8350" },
    { label: "X (Twitter)", url: "https://twitter.com/Namit507" },
    { label: "Email", url: "mailto:namit507@gmail.com" },
  ],

  metrics: [
    { value: "129K+", label: "Census tracts analyzed" },
    { value: "1.1M+", label: "Social posts processed" },
    { value: "2.4M", label: "Images in ML workflows" },
    { value: "91.6%", label: "Best model accuracy" },
  ],

  // Signature findings — the hook layer under the hero. One surprising result
  // per domain; each tile opens the full project record (`project` is a
  // projects[].id). Every number is quoted from that project's excerpt.
  findings: [
    { project: "02", value: "+0.57", label: "LLM sentiment bias", source: "AAPOR 2025",
      hook: "Ten LLM variants rated EV sentiment more positive than the Reddit data showed." },
    { project: "01", value: "42%", label: "Squad-status premium", source: "Moneyball FC",
      hook: "What squad status adds to market value across a €38bn transfer market." },
    { project: "06", value: "97%", label: "Smaller network", source: "LEXNet",
      hook: "A traffic classifier cut 97% in size — and it got faster and more accurate." },
    { project: "07", value: "50.7%", label: "Protection lost", source: "Western Ghats",
      hook: "The drop in protected coverage between two conservation plans, across 142 taluks." },
  ],

  results: [
    { metric: "100%", title: "Broadband completeness", detail: "Full broadband data completeness across 129,572 U.S. census tracts through multi-source fusion." },
    { metric: "35%", title: "Discoverability gain", detail: "Search discoverability uplift in open-data repository through hierarchical taxonomy redesign." },
    { metric: "90%", title: "Maintenance reduction", detail: "Reduced manual maintenance overhead via bulk metadata automation and schema-compliance workflows." },
    { metric: "844", title: "Blood donations", detail: "Helped organize a two-day blood donation drive with 60+ volunteers and 1,000+ donor records." },
  ],

  // Institutions behind the work, in rough reverse chronology, for the
  // marquee under the hero.
  affiliations: [
    "Institute for Mind and Brain · USC",
    "Social Data Science Center · UMD",
    "Institute for Social Research · U. Michigan",
    "Joint Program in Survey Methodology",
    "University of Maryland",
    "AAPOR",
    "Springer",
    "Legistify",
    "Accenture",
    "Indian Red Cross Society",
    "BITS Pilani",
  ],

  // Honours as seals under the education tiles (from `achievements` below).
  honors: [
    { top: "Fellowship", big: "Dean's", bottom: "JPSM · UMD · 2025–26" },
    { top: "HRD · Rank", big: "1st", bottom: "of 180 · BITS Pilani" },
    { top: "Water & Wastewater", big: "Top 10", bottom: "of 98 · BITS Pilani" },
  ],

  interests: [
    "Survey Methodology", "Causal Inference", "Transformer NLP", "Geospatial Analysis",
    "Privacy-Preserving AI", "Statistical Modeling", "Deep Learning", "Sentiment Analysis",
  ],

  education: [
    {
      institution: "University of Maryland, College Park",
      degree: "M.S., Survey & Data Science (Data Science Track)",
      dates: "Aug 2024 – May 2026",
      location: "College Park, MD, USA",
      highlights: ["GPA: 3.814/4.0", "JPSM Dean's Fellowship 2025–26"],
      coursework: [
        "Statistical Modeling & ML I/II", "Fundamentals of Data Collection I/II",
        "Experimental Design & Causal Inference", "Long-Context Language Models",
        "ML for Social Science", "Applied Sampling", "Total Survey Error",
      ],
    },
    {
      institution: "BITS Pilani",
      degree: "B.E. (Hons.) Civil Engineering · Minor: Data Science",
      dates: "Nov 2020 – Jul 2024",
      location: "Pilani, RJ, India",
      highlights: ["GPA: 3.327/4.0"],
      coursework: ["Foundations of Data Science", "ML", "AI", "Data Mining", "Probability & Statistics"],
    },
  ],

  experience: [
    {
      org: "Institute for Mind and Brain, U. South Carolina",
      role: "Data Scientist II",
      dates: "May 2026 – Present",
      location: "Columbia, SC, USA",
      current: true,
      // `hook` is the one line a role shows on the timeline; `bullets` stay
      // the full record behind the card (and the sync join on org + role).
      hook: "Led an AI proof-of-concept into production; models across 260 participants.",
      bullets: [
        "Led an AI proof-of-concept through production delivery — a React, TypeScript, and Python analytics platform with operational KPIs, geospatial insights, model leaderboards, and a grounded LLM assistant.",
        "Built Python and R extraction and transformation pipelines folding REDCap APIs, biosignals, temperature streams, and clinical EHR data into validated Parquet datasets with schema checks and audit logging.",
        "Developed PyTorch CNN-LSTM and Transformer models across 260 participants using imputation, feature selection, ablations, subgroup analysis, AUROC/AUPRC, and bootstrap confidence intervals.",
      ],
    },
    {
      org: "Social Data Science Center, UMD",
      role: "Graduate Research Assistant",
      dates: "Jan 2026 – May 2026",
      location: "College Park, MD, USA",
      hook: "Automated an 18-dataset open-data catalog — 90% less manual upkeep.",
      bullets: [
        "Engineered Python automation suite over CKAN REST API managing the lifecycle of 18 datasets, ensuring 100% resource accessibility and data integrity.",
        "Architected a hierarchical thematic taxonomy for the open-data catalog, lifting search discoverability by 35%.",
        "Implemented bulk metadata update scripts cutting manual maintenance by 90% with strict schema compliance.",
      ],
    },
    {
      org: "Institute for Social Research, U. Michigan",
      role: "Research Assistant",
      dates: "May 2025 – Dec 2025",
      location: "Ann Arbor, MI, USA",
      hook: "Fused broadband data for all 129,572 U.S. census tracts — 100% complete.",
      bullets: [
        "Deployed a geospatial integration pipeline across 129,572 U.S. census tracts and 3 RUCA strata, achieving 100% broadband completeness and reducing baseline missingness by 28.6%.",
        "Built a stratified epidemiological model over 2,788 tracts with 100% social-determinant coverage, surfacing significant rural inflections (p < 0.01).",
        "Designed a multi-stage QA protocol identifying 15% spatial-clustering violations; 85% of tracts hit ≥95% temporal completeness.",
      ],
    },
    {
      org: "Joint Program in Survey Methodology (JPSM)",
      role: "Teaching & Graduate Assistant",
      dates: "Feb 2025 – May 2026",
      location: "College Park, MD, USA",
      hook: "TA for graduate data privacy; rebuilt Canvas for 125+ students.",
      bullets: [
        "Assisted SURV735 (Data Privacy & Confidentiality), supporting 23 graduate students.",
        "Redesigned Canvas LMS infrastructure for 10+ instructors and 125+ students; +30% satisfaction, -40% setup time.",
      ],
    },
    {
      org: "Legistify Services Pvt. Ltd.",
      role: "Machine Learning Engineer",
      dates: "Jan 2024 – Jun 2024",
      location: "Gurugram, HR, India",
      hook: "Logo similarity across 2.4M images at 92% precision; 70% less manual review.",
      bullets: [
        "Engineered a logo-similarity detection system across 2.4M images at 92% precision, cutting manual review by 70%.",
        "Deployed Azure Cognitive Services workflows on 50,000+ legal filings with 95% extraction accuracy and bilingual OCR.",
        "Built trademark similarity over 50,000 vs 300,000 marks at 92% accuracy, 60% lower compute.",
      ],
    },
    {
      org: "Accenture",
      role: "Advanced Application Engineering Analyst",
      dates: "Jun 2023 – Aug 2023",
      location: "Bangalore, KA, India",
      hook: "Threat classification at 89% accuracy; 120+ vulnerabilities surfaced.",
      bullets: [
        "Threat-classification pipeline at 89% accuracy; -20% incident detection latency.",
        "Pen-tested 50+ web apps, surfacing 120+ vulnerabilities (15 critical).",
        "Processed 10M+ daily log events with Python automation.",
      ],
    },
    {
      org: "Indian Red Cross Society",
      role: "Web Developer",
      dates: "May 2022 – Jul 2022",
      location: "Bangalore, KA, India",
      hook: "Volunteer and donor registry in Drupal — 50% less manual entry.",
      bullets: [
        "Drupal CMS for volunteer registry and donor database — 50% less manual entry.",
        "Localized to Hindi & Kannada, 95% bug-free across 10,000+ monthly visitors.",
      ],
    },
  ],

  skills: [
    {
      name: "Survey & Research Methods", score: 98, tier: "Research core", featured: true,
      summary: "How to ask a question so the answer survives contact with reality.",
      tools: ["Survey Methodology", "Causal Inference", "Applied Sampling", "Total Survey Error", "Data Quality", "Experimental Design", "Geospatial Analysis", "Statistical Modeling"],
    },
    {
      name: "AI / ML", score: 95, tier: "Applied ML focus", featured: true,
      summary: "Models that leave the notebook and keep working.",
      tools: ["PyTorch", "TensorFlow", "Keras", "Hugging Face", "LangChain", "LlamaIndex", "LangGraph", "PySpark", "NLTK", "spaCy", "scikit-learn"],
    },
    {
      name: "Core AI Systems", score: 91, tier: "Modeling backbone",
      summary: "The bridge between a research question and something that runs.",
      tools: ["LLMs", "Generative AI", "RLHF/DPO", "Deep Learning", "NLP", "Computer Vision", "MLOps"],
    },
    {
      name: "Programming", score: 84, tier: "Analysis languages",
      summary: "The everyday tools \u2014 analysis, automation, and quick prototypes.",
      tools: ["Python", "R", "Java", "C++", "JavaScript", "TypeScript", "HTML/CSS", "Bash"],
    },
    {
      name: "Data & Databases", score: 82, tier: "Data infrastructure",
      summary: "Getting data in, out, and back again without losing any of it.",
      tools: ["SQL", "PostgreSQL", "MySQL", "MongoDB", "Cassandra", "Snowflake", "Neo4j", "Pinecone", "Spark", "Kafka"],
    },
    {
      name: "Cloud & Analytics", score: 74, tier: "Platform support",
      summary: "Where the findings go once somebody other than me needs them.",
      tools: ["AWS", "Azure", "GCP", "Tableau", "Power BI", "MLflow", "Qualtrics", "STATA"],
    },
    {
      name: "DevOps & Delivery", score: 70, tier: "Delivery layer",
      summary: "Shipping it, then keeping it up.",
      tools: ["Git", "Docker", "Kubernetes", "Jenkins", "REST APIs", "Django", "Flask", "Angular", "React", "Terraform", "Ansible"],
    },
  ],

  publications: [
    {
      category: "Journal Article",
      title: "Achieving Sustainability in Supply Chain during Disruption Times: Role of Industry 4.0",
      venue: "Advances in Data-Driven Computing and Intelligent Systems · Springer",
      date: "Feb 2024",
      url: "https://www.springerprofessional.de/en/achieving-sustainability-in-supply-chain-during-disruption-times/26762004",
      citation: "Shrivastava, N., et al. (2024). Springer.",
      hook: "Fuzzy-AHP over 200+ automotive experts ranks 5 Industry 4.0 technologies and 6 green practices.",
      excerpt:
        "Survey of 200+ automotive supply-chain experts using fuzzy-AHP to rank 5 Industry 4.0 technologies and 6 green-supply-chain practices, plus an ISM/MICMAC framework.",
      stats: [
        { v: "200+", k: "experts surveyed" },
        { v: "9/9", k: "max driving power" },
        { v: "<0.10", k: "consistency ratio" },
      ],
    },
    {
      category: "Conference Paper",
      title: "Analyzing Public Perceptions and Sentiment of Electric Vehicles in the Era of Sustainable Transformation",
      venue: "80th Annual AAPOR Conference · St. Louis, MO",
      date: "May 2025",
      url: "https://aapor.confex.com/aapor/2025/meetingapp.cgi/Paper/3714",
      citation: "Chakravarty, S. & Shrivastava, N. (2025). AAPOR.",
      hook: "1.1M+ posts, DistilBERT at 91.6% — and ten LLM variants scoring +0.57 more positive than Reddit.",
      excerpt:
        "Multi-source sentiment pipeline over 1.1M+ social posts and 40 NYT articles using DistilBERT (91.6% accuracy). Compared 10 Groq LLM variants — uncovered a +0.57 systematic positive sentiment bias relative to Reddit data, F(2,549)=28.43, p<0.001.",
      stats: [
        { v: "1.1M+", k: "social posts" },
        { v: "91.6%", k: "DistilBERT acc." },
        { v: "+0.57", k: "LLM bias" },
      ],
    },
  ],

  // Talks and media, newest first. `links` puts one or more links in the
  // tile's footer; `tags` are optional chips.
  talks: [
    {
      title: "U.S. International Development and Foreign Aid Post-2025",
      type: "Podcast",
      venue: "OneAID Community · UMD International Education Policy",
      date: "May 2026",
      location: "College Park, MD, USA",
      url: "https://www.youtube.com/watch?v=iCmVJxEPvAs",
      excerpt:
        "Produced the episode\u2019s audio with ElevenLabs generative AI \u2014 transcription of the interviews and the narrated voiceover \u2014 for a UMD seminar podcast with former USAID staff and Rep. John Olszewski. Co-authored the OneAID guest blog it accompanies.",
      tags: ["ElevenLabs", "Generative AI audio"],
      links: [
        { label: "Listen", url: "https://www.youtube.com/watch?v=iCmVJxEPvAs" },
        { label: "Read the blog", url: "https://oneaidcommunity.org/2026/05/30/us-international-development-foreign-aid-post-2025/" },
      ],
    },
    {
      title: "Analyzing Public Perceptions and Sentiment of Electric Vehicles in the Era of Sustainable Transformation",
      type: "Conference Presentation",
      venue: "80th Annual AAPOR Conference",
      date: "May 16, 2025",
      location: "St. Louis, MO, USA",
      url: "https://aapor.confex.com/aapor/2025/meetingapp.cgi/Paper/3714",
      excerpt:
        "Presented transformer-based EV sentiment research at AAPOR — 1.1M+ post pipeline, 91.6% DistilBERT accuracy, and measurable LLM sentiment bias.",
      links: [{ label: "Conference page", url: "https://aapor.confex.com/aapor/2025/meetingapp.cgi/Paper/3714" }],
    },
  ],

  teaching: [
    {
      title: "SURV735: Data Privacy & Confidentiality",
      type: "Teaching Assistant",
      venue: "JPSM, University of Maryland",
      date: "Spring 2025",
      excerpt: "Supported graduate instruction in data privacy, confidentiality, and privacy-preserving statistical methods (Dr. Jörg Drechsler, IAB).",
      bullets: ["23 graduate students", "Differential privacy", "Synthetic data"],
    },
    {
      title: "Canvas LMS Infrastructure & Course Administration",
      type: "Graduate Assistant",
      venue: "JPSM, University of Maryland",
      date: "Spring 2025",
      excerpt: "Redesigned Canvas LMS infrastructure for 10+ instructors and 125+ students with reusable templates and automated grading workflows.",
      bullets: ["+30% satisfaction", "−40% setup time", "Accessibility compliant"],
    },
  ],

  // 20 portfolio entries condensed from _portfolio/*.md
  projects: [
    { id: "01", title: "Player Market Value Analysis in Elite European Football", type: "Graduate Research", date: "Sep–Dec 2025", venue: "UMD",
      excerpt: "Cross-classified multilevel model on 7,023 player-season observations across 2,159 elite players — explained 78% of player-level variance and quantified a 42% squad-status premium across the €38bn transfer market.",
      tags: ["Multilevel Modeling", "Sports Analytics", "Transfermarkt"],
      themes: ["Sports", "Stats & forecasting"],
      url: "https://github.com/namo507/Project_Moneyball_FC" },
    { id: "02", title: "Public Sentiment of EVs in Sustainable Transformation", type: "AAPOR 2025 Conference", date: "Nov 2024 – May 2025", venue: "AAPOR · St. Louis",
      excerpt: "Sentiment pipeline over 1.1M+ social posts using DistilBERT (91.6%). Compared 10 Groq LLM variants and exposed +0.57 positive bias, F(2,549)=28.43.",
      tags: ["NLP", "Transformers", "Survey research"],
      themes: ["Survey & public data", "Machine learning"],
      url: "https://github.com/namo507/AAPOR-Project-EV-Sentiment-Analysis" },
    { id: "03", title: "EPL Spending Analysis & 20-Year Forecasting", type: "Sports Analytics Course", date: "Jan–Apr 2025", venue: "UMD",
      excerpt: "Integrated 30 EPL seasons into a 600+ record dataset; built RF, ARIMA, Prophet, LSTM, SVR — 72.3% out-of-sample accuracy with 20-year forecasts.",
      tags: ["Time Series", "Random Forest", "LSTM"],
      featured: 4, hook: "30 EPL seasons, five model families, 72.3% out-of-sample \u2014 then a 20-year forecast.",
      themes: ["Sports", "Stats & forecasting"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
    { id: "04", title: "Air Pollution Abatement & Modeling", type: "Undergraduate Thesis", date: "Aug–Dec 2023", venue: "BITS Pilani",
      excerpt: "Processed 26 ambient samples over 766 hours; PM10 mean 184.2 µg/m³ with 64.5% exceedance. ML + Gaussian plume models, R² up to 0.87.",
      tags: ["Environmental ML", "Gaussian Plume"],
      themes: ["Environment & civil"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
    { id: "05", title: "ML/IoT in Concrete Technology & SHM", type: "Undergraduate Research", date: "May–Dec 2023", venue: "BITS Pilani",
      excerpt: "Multilabel CNN on 42,520 road-surface images across 5 distress categories — 86.67% accuracy, 88.19% F1; expanded to 245,735 instances.",
      tags: ["CNN", "IoT", "Computer Vision"],
      themes: ["Machine learning", "Environment & civil"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
    { id: "06", title: "LEXNet: Lightweight Explainable CNNs for Internet Traffic", type: "Undergraduate Research", date: "Aug–Dec 2023", venue: "BITS Pilani",
      excerpt: "Architected LEXNet over 1.5M flows / 200 application classes — 97% smaller, 93% faster inference, +4% accuracy with prototype explanations.",
      tags: ["XAI", "CNN", "Networks"],
      themes: ["Machine learning"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
    { id: "07", title: "Madhav Gadgil vs. Kasturirangan Reports", type: "Course Project", date: "Apr 2023", venue: "BITS Pilani",
      excerpt: "Compared two Western Ghats conservation frameworks across 6 states, 44 districts, 142 taluks — quantified a 50.7% reduction in protected coverage.",
      tags: ["Policy Analysis", "Conservation"],
      themes: ["Environment & civil", "Survey & public data"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
    { id: "08", title: "Active Learning for Forest Cover Classification", type: "ML Course Project", date: "Sep–Dec 2022", venue: "BITS Pilani",
      excerpt: "Active learning on 581,012 observations, 54 features — 85% accuracy, +15pp over random sampling, 60–70% lower labeling cost.",
      tags: ["Active Learning", "Classification"],
      featured: 5, hook: "85% accuracy on 581K observations \u2014 with 60\u201370% less labeling.",
      themes: ["Machine learning"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
    { id: "09", title: "Automated Plagiarism Detector for Text & Images", type: "AI Course Project", date: "Sep–Dec 2022", venue: "BITS Pilani",
      excerpt: "Dual-search detector at 68.1% accuracy with LinearSVC; 8×8 average-hash for image plagiarism plus automated Excel reporting.",
      tags: ["NLP", "Image Hashing", "SVM"],
      themes: ["Machine learning"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
    { id: "10", title: "CNN Image Classification Suite", type: "Course Project", date: "2022–2023", venue: "BITS Pilani",
      excerpt: "Put several convolutional architectures head to head on the same image sets, then read the confusion matrices to see what each one kept getting wrong.",
      tags: ["CNN", "Computer Vision"],
      themes: ["Machine learning"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
    { id: "11", title: "Design of Experiments — Applied Analysis", type: "Course Project", date: "2022", venue: "BITS Pilani",
      excerpt: "Factorial designs and ANOVA on engineering data \u2014 not just whether an effect was there, but how big, and whether it would show up again.",
      tags: ["DOE", "ANOVA"],
      themes: ["Stats & forecasting"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
    { id: "12", title: "Statistical Forecasting of Solar Energy", type: "Applied Statistics", date: "Sep–Dec 2022", venue: "BITS Pilani",
      excerpt: "14-year solar dataset with 8 meteorological parameters; correlations >0.80 for key GHI factors; SARIMA at 5.93% MAPE on 781 weeks.",
      tags: ["SARIMA", "Forecasting"],
      themes: ["Stats & forecasting", "Environment & civil"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
    { id: "13", title: "Taj Mahal Environmental Impact Assessment", type: "Course Project", date: "2023", venue: "BITS Pilani",
      excerpt: "What tourism and policy are doing to the air around the Taj Mahal, with the three sets of variables finally in one model.",
      tags: ["EIA", "Environmental Science"],
      themes: ["Environment & civil"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
    { id: "14", title: "Adult Income Classification", type: "Course Project", date: "2022", venue: "BITS Pilani",
      excerpt: "Gradient-boosted trees and logistic regression on income brackets \u2014 then a hard look at who the model was getting wrong, and why.",
      tags: ["Classification", "Fairness"],
      themes: ["Machine learning", "Survey & public data"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
    { id: "15", title: "Indian Red Cross Society — Website Development", type: "Web Development", date: "May–Jul 2022", venue: "Bangalore, India",
      excerpt: "Drupal CMS volunteer registry and donor database; localization in Hindi and Kannada; 95% bug-free across 10,000+ monthly visitors.",
      tags: ["Drupal", "Localization"],
      themes: ["Survey & public data"],
      url: "https://github.com/namo507/Website-Development-IRCS" },
    { id: "16", title: "Voice Gender Recognition via Acoustic Features", type: "Independent DS Project", date: "Jul 2022", venue: "BITS Pilani",
      excerpt: "Benchmarked 5 ML algorithms on 3,168 voice samples — Random Forest at 98.3% accuracy with only 11 misclassifications on the held-out test.",
      tags: ["Audio ML", "Random Forest"],
      featured: 6, hook: "Random Forest at 98.3% on 3,168 voices \u2014 11 misses on the held-out test.",
      themes: ["Machine learning"],
      url: "https://github.com/namo507/Data-Science-Minor-Project" },
    { id: "17", title: "Performance-Based Seismic Design", type: "Study-Oriented Project", date: "2023–2024", venue: "BITS Pilani",
      excerpt: "Pushing structures past the elastic limit on paper \u2014 nonlinear pushover and capacity-spectrum work from the civil engineering years.",
      tags: ["Civil Engineering", "Seismic"],
      themes: ["Environment & civil"],
      url: "https://github.com/namo507/Study-Oriented-Project" },
    { id: "18", title: "Imputation Benchmarking for Mixed-Type Survey Data", type: "Methods Research", date: "2025", venue: "UMD",
      excerpt: "Single versus multiple imputation, tested against the kind of missingness data actually has. The question was never accuracy \u2014 it was whether the conclusions still held.",
      tags: ["Missing Data", "Imputation"],
      featured: 1, hook: "Single vs. multiple imputation, judged on whether the conclusions survive \u2014 not on accuracy.",
      themes: ["Survey & public data", "Stats & forecasting"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
    { id: "19", title: "Detroit Sampling Design — Applied Sampling", type: "Course Project", date: "2025", venue: "UMD",
      excerpt: "A stratified cluster sample built around Detroit's actual frame, trading precision against budget until the design paid for itself.",
      tags: ["Sampling", "Survey Design"],
      featured: 2, hook: "A stratified cluster sample on Detroit's real frame, trading precision against budget.",
      themes: ["Survey & public data"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
    { id: "20", title: "CTtransit RFP — Transit Analytics", type: "Applied Project", date: "2025", venue: "UMD",
      excerpt: "A full response to a Connecticut transit RFP \u2014 who rides, which routes to change, and how to explain both to the people signing off.",
      tags: ["Transit", "Analytics"],
      featured: 3, hook: "Who rides, which routes to change, and how to explain both to the people signing off.",
      themes: ["Survey & public data"],
      url: "https://www.linkedin.com/in/namit-shrivastava-baab47204/details/projects/" },
  ],

  github: {
    profileUrl: "https://github.com/namo507",
    reposUrl: "https://github.com/namo507?tab=repositories",
    starredUrl: "https://github.com/namo507?tab=stars",
    // Counts verified against the live GitHub API (November 2026).
    stats: [
      { v: "46", k: "Public repositories" },
      { v: "33", k: "Original builds" },
      { v: "7", k: "Starred spotlight" },
      { v: "68", k: "Total accessible" },
    ],
    languageMix: [
      { lang: "Jupyter Notebook", count: 7 },
      { lang: "HTML", count: 5 },
      { lang: "Python", count: 2 },
      { lang: "R", count: 2 },
      { lang: "TypeScript", count: 2 },
      { lang: "SCSS", count: 1 },
      { lang: "TeX", count: 1 },
    ],
    // First four show by default (builds you won't find elsewhere on the page);
    // the rest sit behind "Show more".
    featured: [
      { name: "career-ops", lang: "Go", desc: "AI-powered job search system on Claude Code — 14 skill modes, dashboard, PDF generation.",
        metric: "14", metricLabel: "skill modes", url: "https://github.com/namo507/career-ops" },
      { name: "live-meeting-copilot", lang: "TypeScript", desc: "Live meeting copilot prototype for real-time assistance and transcription.",
        metric: "TS", metricLabel: "stack", url: "https://github.com/namo507/live-meeting-copilot" },
      { name: "office-doc-redactor", lang: "TypeScript", desc: "Word add-in for redacting sensitive fields with confidentiality headers and tracked changes.",
        metric: "3", metricLabel: "redaction patterns", url: "https://github.com/namo507/office-doc-redactor" },
      { name: "Smart-Order-Routing-SOR", lang: "Jupyter", desc: "Strategy backtesting toolkit for SOR with TWAP execution and VWAP benchmarking.",
        metric: "2", metricLabel: "benchmark styles", url: "https://github.com/namo507/Smart-Order-Routing-SOR" },
      { name: "AAPOR-Project-EV-Sentiment-Analysis", lang: "HTML", desc: "Multi-source EV sentiment analysis comparing Reddit, NYT, and LLM-based interpretation.",
        metric: "91.6%", metricLabel: "model accuracy", url: "https://github.com/namo507/AAPOR-Project-EV-Sentiment-Analysis" },
      { name: "Project_Moneyball_FC", lang: "R", desc: "Multilevel football market-value analysis spanning player, club, and league.",
        metric: "7,023", metricLabel: "rows modeled", url: "https://github.com/namo507/Project_Moneyball_FC" },
      { name: "n8n-Project", lang: "JavaScript", desc: "Daily weather automation pulling OpenWeatherMap, logging to Supabase, sending HTML briefs.",
        metric: "5", metricLabel: "workflow stages", url: "https://github.com/namo507/n8n-Project" },
      { name: "namo507.github.io", lang: "JavaScript", desc: "Source repo for the personal academic site, integrating CV, projects, GitHub showcase.",
        metric: "17", metricLabel: "project writeups", url: "https://github.com/namo507/namo507.github.io" },
    ],
    // Pulled from the live GitHub API (sorted by last push, November 2026).
    recent: [
      { name: "esd-redcap-metadata-watcher", lang: "Python", updated: "Nov 2026", url: "https://github.com/namo507/esd-redcap-metadata-watcher" },
      { name: "GenAI-SDE-Leetcode", lang: "TypeScript", updated: "Oct 2026", url: "https://github.com/namo507/GenAI-SDE-Leetcode" },
      { name: "namo507.github.io", lang: "Python", updated: "Oct 2026", url: "https://github.com/namo507/namo507.github.io" },
      { name: "Trentorch-Practice", lang: "Repo", updated: "Oct 2026", url: "https://github.com/namo507/Trentorch-Practice" },
      { name: "ESD-Lab-USC", lang: "Python", updated: "Sep 2026", url: "https://github.com/namo507/ESD-Lab-USC" },
      { name: "OBS", lang: "Repo", updated: "Jul 2026", url: "https://github.com/namo507/OBS" },
      { name: "live-meeting-copilot", lang: "TypeScript", updated: "Apr 2026", url: "https://github.com/namo507/live-meeting-copilot" },
      { name: "Team-PSID", lang: "Jupyter", updated: "Apr 2026", url: "https://github.com/namo507/Team-PSID" },
    ],
  },

  // 2026 research pipeline — titles and years verified against the public
  // ORCID record (0009-0005-7920-8350). Each links to the ORCID works list.
  worksInProgress: [
    { title: "PSID Generic Crisis Module — NLP Utility-Burden Optimization for Survey Question Selection", year: "2026", kind: "Research output" },
    { title: "Benchmarking In-Context Learning against Chained Equations: A Simulation Study on Item Nonresponse Adjustment", year: "2026", kind: "Working paper" },
    { title: "Multi-Stage Area Probability Sample Design for the Detroit Transportation Security Survey", year: "2026", kind: "Working paper" },
    { title: "State of Connecticut DOT: CTtransit Fixed-Route Bus System", year: "2026", kind: "Working paper" },
    { title: "Guest Blog: The Future of International Aid and Development — Lessons at the Intersection of Scholarship and Practice", year: "2026", kind: "Blog post" },
  ],

  achievements: [
    "JPSM Dean's Fellowship Award (AY 2025–26, UMD)",
    "1st rank in HRD (180 students, BITS Pilani)",
    "Top 10 in Water & Wastewater Treatment (98 students, BITS Pilani)",
    "Microsoft Certified: Azure AI Fundamentals",
    "API Programming (Postman certified)",
  ],

  service: [
    { org: "Terrapin Leadership Institute, UMD", role: "Member", dates: "Aug 2024 – May 2025", note: "Workshops on leadership, ethics, inclusion, resilience." },
    { org: "NSS · BITS Pilani", role: "Exec & Blood Donation Camp Core", dates: "Mar 2022 – Dec 2023", note: "Two-day blood drive — 60+ volunteers, 1,000+ donors, 844 successful donations." },
    { org: "Peer Mentorship Program · BITS Pilani", role: "Mentor", dates: "Aug 2021 – Dec 2023", note: "Onboarding and academic support for incoming students." },
  ],

  navigation: [
    { id: "home", label: "Home" },
    { id: "cv", label: "CV" },
    { id: "publications", label: "Publications" },
    { id: "projects", label: "Projects" },
    { id: "github", label: "GitHub" },
    { id: "talks", label: "Talks" },
    { id: "teaching", label: "Teaching" },
    { id: "contact", label: "Contact" },
  ],
};
