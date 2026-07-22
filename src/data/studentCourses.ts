export interface VideoLesson {
  id: string;
  title: string;
  subject: string;
  duration: string;
  rating: number;
  instructor: string;
  views: string;
  description: string;
  videoUrl: string; // Placeholder or simulation
  thumbnailUrl: string;
  colorTheme: string; // Hex or tailwind color for branding
  transcript: string; // For the AI tutor to use to answer contextually
  quizzes: {
    question: string;
    options: string[];
    correctAnswer: number; // Index
    explanation: string;
  }[];
}

export interface StudentNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "announcement" | "quiz" | "achievement";
}

export interface ContinueLearning {
  lessonId: string;
  title: string;
  subject: string;
  progress: number; // 0 to 100
  timeLeft: string;
  thumbnailUrl: string;
}

export const STUDENT_NOTIFICATIONS: StudentNotification[] = [
  {
    id: "not_stud_1",
    title: "New Video Uploaded",
    message: "Grade 12 Physical Sciences: Doppler Effect Masterclass is now live. Complete it to earn 150 XP!",
    time: "10 mins ago",
    read: false,
    type: "announcement"
  },
  {
    id: "not_stud_2",
    title: "Post-Video Quiz Complete!",
    message: "Excellent job! You scored 4/5 on the Grade 12 Calculus Quiz and earned a 'Derivatives Maestro' badge.",
    time: "2 hours ago",
    read: true,
    type: "achievement"
  },
  {
    id: "not_stud_3",
    title: "Weekly Assessment Due",
    message: "Your teacher Mrs. Lindiwe Cele has assigned a mandatory Calculus Term 2 practice test due in 3 days.",
    time: "1 day ago",
    read: false,
    type: "quiz"
  }
];

export const CONTINUE_LEARNING_LIST: ContinueLearning[] = [
  {
    lessonId: "less_calc_1",
    title: "Grade 12 Calculus: Rate of Change",
    subject: "Mathematics",
    progress: 72,
    timeLeft: "3 mins remaining",
    thumbnailUrl: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&q=80&w=600"
  },
  {
    lessonId: "less_phys_1",
    title: "Grade 12 Physical Sciences: Organic Chemistry",
    subject: "Physical Sciences",
    progress: 45,
    timeLeft: "8 mins remaining",
    thumbnailUrl: "https://images.unsplash.com/photo-1532187863486-abf9d39d66e8?auto=format&fit=crop&q=80&w=600"
  },
  {
    lessonId: "less_eng_1",
    title: "Grade 12 EFAL: Poetry - 'First Day After the War'",
    subject: "Languages",
    progress: 15,
    timeLeft: "12 mins remaining",
    thumbnailUrl: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=600"
  }
];

export const STUDENT_VIDEO_LESSONS: VideoLesson[] = [
  {
    id: "less_calc_1",
    title: "Grade 12 Calculus: First Principles & Rate of Change",
    subject: "Mathematics",
    duration: "12:45",
    rating: 4.9,
    instructor: "Mrs. Lindiwe Cele",
    views: "1.2k views",
    description: "Master the foundation of differential calculus under the South African CAPS curriculum. Learn how to derive derivatives from first principles, evaluate limits, and analyze the instantaneous rate of change.",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", // BBB open-source sample video
    thumbnailUrl: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&q=80&w=600",
    colorTheme: "from-[#E92B2A] to-red-950",
    transcript: `Hello learners, and welcome back to Spongein EMIS+ Mathematics Masterclass. I am your instructor, Mrs. Lindiwe Cele. Today, we are cracking down on Grade 12 Calculus, focusing specifically on First Principles and the Instantaneous Rate of Change, which is a major part of your CAPS final Paper 1 exams.

First, let's understand the difference between the average rate of change and the instantaneous rate of change. The average rate of change is the slope of the secant line passing through two points. We write this as:
Average rate of change = [f(x + h) - f(x)] / h

But what happens as the distance between these two points, which we call 'h', shrinks closer and closer to zero? Yes! We take the limit as h approaches zero. This is the definition of a derivative from first principles!
f'(x) = lim (h -> 0) [f(x + h) - f(x)] / h

Let's work through an exam question. Find the derivative of f(x) = 2x^2 from first principles.
First, write out f(x + h) = 2(x + h)^2 = 2(x^2 + 2xh + h^2) = 2x^2 + 4xh + 2h^2.
Now, substitute this back into our formula:
[f(x + h) - f(x)] / h = [2x^2 + 4xh + 2h^2 - 2x^2] / h = [4xh + 2h^2] / h.
Factor out 'h' in the numerator: h(4x + 2h) / h = 4x + 2h.
Finally, apply the limit: lim (h -> 0) (4x + 2h) = 4x.
So, the derivative of 2x^2 is 4x. Beautiful! This represents the slope of the tangent line at any point x on our parabola.

Keep practicing this formula because first principles is a guaranteed 5 to 6 marks in your final NSC Matric examinations! Feel free to ask our AI Tutor in the side panel if you need more steps.`,
    quizzes: [
      {
        question: "What is the formula for finding the derivative of a function f(x) from first principles?",
        options: [
          "f'(x) = [f(x + h) - f(x)] / h",
          "f'(x) = lim (h -> 0) [f(x + h) - f(x)] / h",
          "f'(x) = lim (h -> 0) [f(x) - f(x + h)] / h",
          "f'(x) = lim (x -> 0) [f(x + h) - f(x)] / x"
        ],
        correctAnswer: 1,
        explanation: "The definition of a derivative from first principles requires taking the limit as the interval 'h' approaches 0 of the difference quotient [f(x+h) - f(x)]/h."
      },
      {
        question: "Calculate the derivative of f(x) = 3x^2 using power rules or first principles.",
        options: [
          "f'(x) = 3x",
          "f'(x) = 6",
          "f'(x) = 6x",
          "f'(x) = 3x^3"
        ],
        correctAnswer: 2,
        explanation: "Using the power rule: d/dx(ax^n) = a * n * x^(n-1). So, d/dx(3x^2) = 3 * 2 * x^1 = 6x."
      },
      {
        question: "In differential calculus, what does the first derivative of a function represent geometrically?",
        options: [
          "The area under the curve",
          "The y-intercept of the function",
          "The slope of the tangent line at any point x on the curve",
          "The length of the secant line passing through two fixed points"
        ],
        correctAnswer: 2,
        explanation: "Geometrically, the first derivative f'(x) at a given point is the slope (gradient) of the tangent line to the graph of f at that point."
      },
      {
        question: "Evaluate lim (h -> 0) (5x + 3h).",
        options: [
          "5x",
          "5x + 3",
          "8x",
          "0"
        ],
        correctAnswer: 0,
        explanation: "Since the limit is as h approaches 0, we substitute h with 0 in the term 3h, which becomes 0. The 5x remains unaffected. So the limit is 5x."
      },
      {
        question: "How many marks is a 'First Principles' question typically worth in the South African NSC Grade 12 Math Paper 1?",
        options: [
          "1 to 2 marks",
          "5 to 6 marks",
          "15 to 20 marks",
          "It is not tested"
        ],
        correctAnswer: 1,
        explanation: "Under the CAPS curriculum, deriving a derivative from first principles is a standard exam question worth approximately 5 to 6 marks in Paper 1."
      }
    ]
  },
  {
    id: "less_phys_1",
    title: "Grade 12 Physical Sciences: IUPAC Nomenclature of Organic Compounds",
    subject: "Physical Sciences",
    duration: "15:20",
    rating: 4.8,
    instructor: "Mrs. Lindiwe Cele",
    views: "980 views",
    description: "A comprehensive guide to naming organic chemical compounds using the international IUPAC rules. We cover alkanes, alkenes, alkynes, alcohols, carboxylic acids, aldehydes, and ketones for CAPS Paper 2.",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1532187863486-abf9d39d66e8?auto=format&fit=crop&q=80&w=600",
    colorTheme: "from-[#2196F3] to-blue-950",
    transcript: `Welcome back, science students. Today we are unpacking Chemistry - specifically IUPAC Organic Nomenclature, which forms a huge portion of Grade 12 Physical Sciences Paper 2.

Remember, organic compounds are compounds containing carbon atoms. To name them correctly under IUPAC guidelines, follow these three golden rules:
Rule 1: Identify the longest continuous carbon chain. This gives us the parent name (meth-, eth-, prop-, but-, pent-, hex-, hept-, oct-).
Rule 2: Identify the functional group. This tells us which homologous series the compound belongs to and determines the suffix (e.g., -ane for alkanes, -ol for alcohols, -oic acid for carboxylic acids).
Rule 3: Number the carbon chain from the side closest to the functional group or substituent branches to give them the lowest possible numbers.

Let's take an example: Draw and name a molecule with a 4-carbon chain, a double bond between carbon 1 and carbon 2, and a methyl branch on carbon 3.
Because of the 4 carbons, the parent chain is 'but-'.
Since there is a double bond, it is an alkene, so the suffix is '-ene'. The double bond is at carbon 1, so we write 'but-1-ene'.
We have a methyl branch (-CH3) at carbon 3.
Putting it all together, we get: 3-methylbut-1-ene.

Notice how we number from the right (closest to the double bond, which takes functional precedence over the alkyl branch) rather than from the left! This is a classic trick examiners use in South African papers to test your understanding of group priorities. Alkenes and functional oxygen groups always take precedence over simple methyl/ethyl groups! Ask me any questions in the AI Tutor panel to practice.`,
    quizzes: [
      {
        question: "What is the suffix used in IUPAC nomenclature for an organic compound containing a carboxylic acid functional group?",
        options: [
          "-al",
          "-ol",
          "-oic acid",
          "-one"
        ],
        correctAnswer: 2,
        explanation: "Carboxylic acids have the functional group -COOH and are named with the suffix '-oic acid' (e.g., ethanoic acid)."
      },
      {
        question: "Name the functional group present in an organic compound with the suffix '-al' (e.g., propanal).",
        options: [
          "Alcohol",
          "Aldehyde",
          "Carboxylic Acid",
          "Ketone"
        ],
        correctAnswer: 1,
        explanation: "Aldehydes have a carbonyl group (C=O) at the end of the carbon chain and use the suffix '-al'."
      },
      {
        question: "For the compound 3-methylbut-1-ene, why does numbering start closest to the double bond instead of the methyl branch?",
        options: [
          "Substituents always take priority over double bonds",
          "Functional groups (like double bonds) take priority over alkyl substituent branches",
          "We always number alphabetically",
          "It is named from left to right unconditionally"
        ],
        correctAnswer: 1,
        explanation: "Under IUPAC rules, unsaturations like double bonds (alkenes) and functional groups have higher naming priority than alkyl branches, so the chain is numbered to give the double bond the lowest possible position number."
      },
      {
        question: "Which homologous series is saturated?",
        options: [
          "Alkenes",
          "Alkynes",
          "Alkanes",
          "Esters"
        ],
        correctAnswer: 2,
        explanation: "Alkanes are saturated hydrocarbons because they contain only single covalent carbon-carbon bonds, meaning they hold the maximum number of hydrogen atoms."
      },
      {
        question: "What is the general molecular formula of an alkyne homologous series?",
        options: [
          "CnH2n+2",
          "CnH2n",
          "CnH2n-2",
          "CnH2n+1OH"
        ],
        correctAnswer: 2,
        explanation: "Alkynes contain a triple bond and have the general formula CnH2n-2 (e.g., ethyne: C2H2)."
      }
    ]
  },
  {
    id: "less_eng_1",
    title: "Grade 12 EFAL: 'First Day After the War' Poetry Analysis",
    subject: "Languages",
    duration: "10:15",
    rating: 4.7,
    instructor: "Mr. Themba Khumalo",
    views: "720 views",
    description: "Deep-dive analysis of Mazisi Kunene's famous poem 'First Day After the War' for English First Additional Language (EFAL) learners. We explore themes of freedom, apartheid-era struggles, imagery, and structure.",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=600",
    colorTheme: "from-amber-600 to-amber-950",
    transcript: `Greetings, Grade 12 English learners. Today we are looking at our prescribed CAPS literature poetry module, studying 'First Day After the War' by Mazisi Kunene.

This poem is extremely significant as it describes the emotional explosion and pure joy felt by South Africans when apartheid was dismantled and freedom was finally achieved. The 'war' in the poem is a metaphor for the struggle against racial oppression, violence, and institutionalized inequality.

Let's look at the open lines:
'We heard the songs of a wedding feast.
We saw a soft light
Play on our brother's face.'

Notice the auditory and visual imagery. The comparison of liberation to a 'wedding feast' suggests celebration, unity, union, and fresh beginnings. The 'soft light' represents hope, peace, and the return of human dignity.

Kunene then describes how the news traveled:
'We ran to the open space
And shouted to the echoes
And shook hands with the ancestors...'

Why shaking hands with the ancestors? This is a beautiful African cultural reference. It implies that liberation was not achieved alone, but was guided and blessed by those who fought and passed on. The ancestors are included in the victory.

The poem is written in free verse, which perfectly mirrors the theme of newly found freedom. There are no rigid rhyme schemes or structures, showing that the poet is no longer constrained. Watch for questions on tone, which is celebratory, triumphant, and joyous. Let's practice with a few quiz questions!`,
    quizzes: [
      {
        question: "Who wrote the poem 'First Day After the War'?",
        options: [
          "Oswald Mtshali",
          "Mazisi Kunene",
          "Sipho Sepamla",
          "Wole Soyinka"
        ],
        correctAnswer: 1,
        explanation: "The poem 'First Day After the War' was written by the celebrated Zulu poet and scholar Mazisi Kunene."
      },
      {
        question: "What does the 'war' in the poem metaphorically represent?",
        options: [
          "World War II",
          "The Anglo-Boer War",
          "The struggle against Apartheid and racial oppression",
          "A tribal dispute"
        ],
        correctAnswer: 2,
        explanation: "In Kunene's poem, the 'war' is a powerful metaphor representing the brutal period of struggle and trauma under Apartheid oppression."
      },
      {
        question: "Why is the ancestral connection mentioned ('shook hands with the ancestors') in the poem?",
        options: [
          "Because they were afraid of ghosts",
          "To pay respects to those who died in battle and show that liberation was a shared, spiritual triumph with forebears",
          "To describe a funeral",
          "To complain about old customs"
        ],
        correctAnswer: 1,
        explanation: "Shaking hands with the ancestors honors African culture and shows that freedom is a collective, deep-seated triumph that honors past generations who paved the way."
      },
      {
        question: "What is the structural style of the poem?",
        options: [
          "Strict Sonnet",
          "Free verse without a rigid rhyme scheme",
          "A rhyming ballad",
          "Haiku"
        ],
        correctAnswer: 1,
        explanation: "The poem is written in free verse. This absence of rigid structural constraints mirrors the poem's central theme of liberation and freedom."
      },
      {
        question: "What tone is most dominant in the latter half of the poem as the village joins in celebration?",
        options: [
          "Somber and reflective",
          "Triumphant, ecstatic, and celebratory",
          "Melancholic and anxious",
          "Angry and vengeful"
        ],
        correctAnswer: 1,
        explanation: "The dominant tone is ecstatic, celebratory, and triumphant, filled with shouts, embracing, and dancing as the whole land awakens to freedom."
      }
    ]
  }
];
