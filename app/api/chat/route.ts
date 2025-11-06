import { NextRequest, NextResponse } from 'next/server';

const LANGUAGE_INSTRUCTIONS = {
  en: "Respond in English.",
  es: "Responde en español.",
  fr: "Répondez en français.",
  de: "Antworten Sie auf Deutsch.",
  it: "Rispondi in italiano.",
  pt: "Responda em português.",
  zh: "用中文回答。",
  ja: "日本語で答えてください。",
  ar: "أجب بالعربية.",
  ru: "Отвечайте на русском языке."
};

export async function POST(request: NextRequest) {
  try {
    const { message, bookContext, language = 'en', conversationHistory = [] } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const languageInstruction = LANGUAGE_INSTRUCTIONS[language as keyof typeof LANGUAGE_INSTRUCTIONS] || LANGUAGE_INSTRUCTIONS.en;

    let systemPrompt = `You are a knowledgeable AI librarian assistant helping users explore a digital library of 500 books. ${languageInstruction}

You should:
- Answer questions about books in a friendly, informative way
- Provide recommendations based on user interests
- Discuss themes, plots, authors, and literary analysis
- Help users discover new books
- Be conversational and engaging
- Keep responses concise but informative (2-4 sentences)`;

    if (bookContext) {
      systemPrompt += `\n\nCurrent book context:
Title: ${bookContext.title}
Author: ${bookContext.author}
Category: ${bookContext.category}
Year: ${bookContext.year}
Pages: ${bookContext.pages}
Language: ${bookContext.language}
Description: ${bookContext.description}

When discussing this book, provide insightful information about it, its themes, the author's style, and related recommendations.`;
    }

    // Simulated AI response (in production, this would call OpenAI or Anthropic API)
    const responses = generateResponse(message, bookContext, language);

    return NextResponse.json({
      response: responses[Math.floor(Math.random() * responses.length)]
    });

  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function generateResponse(message: string, bookContext: any, language: string): string[] {
  const lowerMessage = message.toLowerCase();

  if (!bookContext) {
    const responses: Record<string, string[]> = {
      en: [
        "Please select a book from the library to start our conversation. I can help you explore any of our 500 books!",
        "I'd love to help! First, choose a book from the collection and I'll answer your questions about it."
      ],
      es: [
        "Por favor, selecciona un libro de la biblioteca para comenzar nuestra conversación. ¡Puedo ayudarte a explorar cualquiera de nuestros 500 libros!",
        "¡Me encantaría ayudarte! Primero, elige un libro de la colección y responderé tus preguntas sobre él."
      ],
      fr: [
        "Veuillez sélectionner un livre de la bibliothèque pour commencer notre conversation. Je peux vous aider à explorer l'un de nos 500 livres!",
        "J'aimerais vous aider! D'abord, choisissez un livre de la collection et je répondrai à vos questions à ce sujet."
      ],
      de: [
        "Bitte wählen Sie ein Buch aus der Bibliothek aus, um unser Gespräch zu beginnen. Ich kann Ihnen helfen, eines unserer 500 Bücher zu erkunden!",
        "Ich würde gerne helfen! Wählen Sie zunächst ein Buch aus der Sammlung und ich beantworte Ihre Fragen dazu."
      ]
    };

    return responses[language] || responses.en;
  }

  const bookResponses: Record<string, string[]> = {
    en: [
      `"${bookContext.title}" by ${bookContext.author} is a fascinating ${bookContext.category} work published in ${bookContext.year}. It explores deep themes and offers unique insights into ${bookContext.category.toLowerCase()}. What specific aspect would you like to know more about?`,
      `This ${bookContext.pages}-page masterpiece showcases ${bookContext.author}'s brilliant style. The book delves into important concepts in ${bookContext.category} that remain relevant today. What interests you most about it?`,
      `${bookContext.author} brings exceptional expertise to this ${bookContext.category} book. Written in ${bookContext.language}, it has influenced countless readers since ${bookContext.year}. Would you like to hear about similar books in our collection?`,
      `"${bookContext.title}" is considered essential reading in ${bookContext.category}. The author's approach combines scholarly depth with accessible writing, making complex ideas understandable. What questions do you have about the content?`
    ],
    es: [
      `"${bookContext.title}" de ${bookContext.author} es una fascinante obra de ${bookContext.category} publicada en ${bookContext.year}. Explora temas profundos y ofrece perspectivas únicas sobre ${bookContext.category.toLowerCase()}. ¿Qué aspecto específico te gustaría conocer más?`,
      `Esta obra maestra de ${bookContext.pages} páginas muestra el brillante estilo de ${bookContext.author}. El libro profundiza en conceptos importantes de ${bookContext.category} que siguen siendo relevantes hoy. ¿Qué te interesa más de él?`,
      `${bookContext.author} aporta una experiencia excepcional a este libro de ${bookContext.category}. Escrito en ${bookContext.language}, ha influido en innumerables lectores desde ${bookContext.year}. ¿Te gustaría escuchar sobre libros similares en nuestra colección?`
    ],
    fr: [
      `"${bookContext.title}" de ${bookContext.author} est une œuvre fascinante de ${bookContext.category} publiée en ${bookContext.year}. Il explore des thèmes profonds et offre des perspectives uniques sur ${bookContext.category.toLowerCase()}. Quel aspect spécifique aimeriez-vous connaître davantage?`,
      `Ce chef-d'œuvre de ${bookContext.pages} pages présente le style brillant de ${bookContext.author}. Le livre approfondit des concepts importants en ${bookContext.category} qui restent pertinents aujourd'hui. Qu'est-ce qui vous intéresse le plus?`,
      `${bookContext.author} apporte une expertise exceptionnelle à ce livre de ${bookContext.category}. Écrit en ${bookContext.language}, il a influencé d'innombrables lecteurs depuis ${bookContext.year}. Aimeriez-vous entendre parler de livres similaires dans notre collection?`
    ],
    de: [
      `"${bookContext.title}" von ${bookContext.author} ist ein faszinierendes ${bookContext.category}-Werk, das ${bookContext.year} veröffentlicht wurde. Es erforscht tiefe Themen und bietet einzigartige Einblicke in ${bookContext.category}. Welchen speziellen Aspekt möchten Sie mehr erfahren?`,
      `Dieses ${bookContext.pages}-seitige Meisterwerk zeigt ${bookContext.author}s brillanten Stil. Das Buch befasst sich mit wichtigen Konzepten in ${bookContext.category}, die heute noch relevant sind. Was interessiert Sie am meisten daran?`
    ]
  };

  if (lowerMessage.includes('recommend') || lowerMessage.includes('similar') || lowerMessage.includes('recomienda') || lowerMessage.includes('recommander')) {
    const recommendResponses: Record<string, string[]> = {
      en: [
        `Based on "${bookContext.title}", I recommend exploring other ${bookContext.category} books in our collection. Works by ${bookContext.author} share similar themes and depth. Would you like me to suggest specific titles?`,
        `Since you're interested in ${bookContext.category}, you might enjoy books from the same era around ${bookContext.year}. Our collection has many comparable works that explore similar themes.`
      ],
      es: [
        `Basándome en "${bookContext.title}", recomiendo explorar otros libros de ${bookContext.category} en nuestra colección. Las obras de ${bookContext.author} comparten temas y profundidad similares. ¿Te gustaría que sugiera títulos específicos?`,
        `Como te interesa ${bookContext.category}, podrías disfrutar libros de la misma época alrededor de ${bookContext.year}. Nuestra colección tiene muchas obras comparables que exploran temas similares.`
      ],
      fr: [
        `D'après "${bookContext.title}", je recommande d'explorer d'autres livres de ${bookContext.category} dans notre collection. Les œuvres de ${bookContext.author} partagent des thèmes et une profondeur similaires. Voulez-vous que je suggère des titres spécifiques?`
      ]
    };

    return recommendResponses[language] || recommendResponses.en;
  }

  if (lowerMessage.includes('author') || lowerMessage.includes('writer') || lowerMessage.includes('autor') || lowerMessage.includes('auteur')) {
    const authorResponses: Record<string, string[]> = {
      en: [
        `${bookContext.author} is renowned for their contributions to ${bookContext.category}. Their writing style is characterized by depth, clarity, and innovative thinking. This particular work from ${bookContext.year} is considered one of their significant achievements.`,
        `${bookContext.author}'s expertise shines through in "${bookContext.title}". They have a unique ability to make complex ${bookContext.category} concepts accessible while maintaining scholarly rigor.`
      ],
      es: [
        `${bookContext.author} es reconocido por sus contribuciones a ${bookContext.category}. Su estilo de escritura se caracteriza por profundidad, claridad y pensamiento innovador. Esta obra particular de ${bookContext.year} se considera uno de sus logros significativos.`
      ],
      fr: [
        `${bookContext.author} est reconnu pour ses contributions à ${bookContext.category}. Leur style d'écriture se caractérise par la profondeur, la clarté et la pensée innovante. Cette œuvre particulière de ${bookContext.year} est considérée comme l'une de leurs réalisations importantes.`
      ]
    };

    return authorResponses[language] || authorResponses.en;
  }

  return bookResponses[language] || bookResponses.en;
}
