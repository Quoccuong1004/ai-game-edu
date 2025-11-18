import { GoogleGenAI, Type, Part, Modality } from '@google/genai';
// FIX: Import EscapeRoomPuzzle for correct type casting.
import type { GameConfig, GameData, EscapeRoomData, EscapeRoomPuzzle, WordSearchData } from '../types';
import { GameGenre } from '../types';

// --- Start of Word Search Grid Generation Logic ---

const GRID_SIZE = 10;
const VIETNAMESE_ALPHABET = 'AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY';
const ENGLISH_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const directions = [
    { dr: 0, dc: 1 },  // Right
    { dr: 1, dc: 0 },  // Down
    { dr: 1, dc: 1 },  // Down-Right
    { dr: 1, dc: -1 }, // Down-Left
    { dr: 0, dc: -1 }, // Left
    { dr: -1, dc: 0 }, // Up
    { dr: -1, dc: -1}, // Up-Left
    { dr: -1, dc: 1 }  // Up-Right
];

// Heuristic to detect if words are likely Vietnamese
const hasVietnameseChars = (words: string[]): boolean => {
    const combined = words.join('').toUpperCase();
    // Check for characters unique to Vietnamese alphabet and for any diacritics
    return /[ĂÂĐÊÔƠƯ]/.test(combined) || combined.normalize('NFD') !== combined.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

const canPlaceWord = (word: string, row: number, col: number, dir: { dr: number, dc: number }, grid: (string | null)[][]): boolean => {
    for (let i = 0; i < word.length; i++) {
        const r = row + i * dir.dr;
        const c = col + i * dir.dc;

        // Check bounds
        if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) {
            return false;
        }

        // Check collision
        if (grid[r][c] !== null && grid[r][c] !== word[i]) {
            return false;
        }
    }
    return true;
};

const placeWordInGrid = (word: string, grid: (string | null)[][]): boolean => {
    const MAX_ATTEMPTS = 150;
    const shuffledDirections = [...directions].sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
        const dir = shuffledDirections[i % shuffledDirections.length];
        const row = Math.floor(Math.random() * GRID_SIZE);
        const col = Math.floor(Math.random() * GRID_SIZE);

        if (canPlaceWord(word, row, col, dir, grid)) {
            for (let j = 0; j < word.length; j++) {
                const r = row + j * dir.dr;
                const c = col + j * dir.dc;
                grid[r][c] = word[j];
            }
            return true;
        }
    }
    console.warn(`Could not place word: ${word}`);
    return false;
};

const createWordSearchGrid = (words: string[]): WordSearchData => {
    const grid: (string | null)[][] = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null));
    
    // Sort words from longest to shortest to increase placement success
    const sortedWords = [...words].sort((a, b) => b.length - a.length);
    const placedWords: string[] = [];

    for (const word of sortedWords) {
        // Normalize word to uppercase and remove diacritics for easier placement
        const normalizedWord = word.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        if (placeWordInGrid(normalizedWord, grid)) {
            placedWords.push(word); // Keep original word for display
        }
    }

    const alphabet = hasVietnameseChars(placedWords) ? VIETNAMESE_ALPHABET : ENGLISH_ALPHABET;

    // Fill the rest of the grid with random letters
    const finalGrid: string[][] = grid.map(row => 
        row.map(cell => cell === null ? alphabet[Math.floor(Math.random() * alphabet.length)] : cell)
    );

    return { grid: finalGrid, words: placedWords };
};

// --- End of Word Search Grid Generation Logic ---


const getQuizSchema = () => ({
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      description: 'Một mảng các câu hỏi trắc nghiệm.',
      items: {
        type: Type.OBJECT,
        properties: {
          question: {
            type: Type.STRING,
            description: 'Nội dung câu hỏi.',
          },
          options: {
            type: Type.ARRAY,
            description: 'Một mảng gồm 4 câu trả lời có thể.',
            items: { type: Type.STRING },
          },
          correctAnswer: {
            type: Type.STRING,
            description: 'Chuỗi chính xác của câu trả lời đúng từ mảng tùy chọn.',
          },
        },
        required: ['question', 'options', 'correctAnswer'],
      },
    },
  },
  required: ['questions'],
});

const getMatchingSchema = () => ({
  type: Type.OBJECT,
  properties: {
    items: {
      type: Type.ARRAY,
      description: 'Một mảng các cặp thuật ngữ và định nghĩa để ghép nối.',
      items: {
        type: Type.OBJECT,
        properties: {
          term: {
            type: Type.STRING,
            description: 'Thuật ngữ, khái niệm hoặc câu hỏi.',
          },
          definition: {
            type: Type.STRING,
            description: 'Định nghĩa hoặc câu trả lời tương ứng.',
          },
        },
        required: ['term', 'definition'],
      },
    },
  },
  required: ['items'],
});

const getEscapeRoomSchema = () => ({
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'Tiêu đề hấp dẫn cho kịch bản phòng thoát hiểm.',
    },
    scenario: {
      type: Type.STRING,
      description: 'Một đoạn văn ngắn (2-4 câu) mô tả bối cảnh và mục tiêu của người chơi (ví dụ: "Bạn bị nhốt trong phòng thí nghiệm của một nhà khoa học điên...").',
    },
    puzzles: {
      type: Type.ARRAY,
      description: 'Một mảng các câu đố nối tiếp nhau mà người chơi phải giải để thoát ra.',
      items: {
        type: Type.OBJECT,
        properties: {
          description: {
            type: Type.STRING,
            description: 'Mô tả chi tiết về câu đố hoặc tình huống hiện tại.',
          },
          clue: {
            type: Type.STRING,
            description: 'Một gợi ý ngắn gọn cho câu đố.',
          },
          answer: {
            type: Type.STRING,
            description: 'Câu trả lời chính xác (một từ hoặc một cụm từ ngắn).',
          },
          feedback: {
            type: Type.STRING,
            description: 'Phản hồi khi người chơi giải đúng câu đố, dẫn dắt đến câu đố tiếp theo hoặc mô tả sự tiến triển.',
          },
          imagePrompt: {
            type: Type.STRING,
            description: 'Một câu lệnh ngắn gọn (dưới 20 từ) BẰNG TIẾNG ANH để tạo hình ảnh minh họa cho câu đố này. Phong cách: digital painting, cinematic lighting. Ví dụ: "A dusty ancient library with a locked chest, fantasy art style".',
          },
        },
        required: ['description', 'clue', 'answer', 'feedback', 'imagePrompt'],
      },
    },
  },
  required: ['title', 'scenario', 'puzzles'],
});

const getWordSearchSchema = () => ({
  type: Type.OBJECT,
  properties: {
    words: {
      type: Type.ARRAY,
      description: 'Một danh sách các từ được giấu trong lưới.',
      items: { type: Type.STRING },
    },
  },
  required: ['words'],
});


export const generateGameContent = async (
  config: GameConfig
): Promise<GameData> => {
  if (!process.env.API_KEY) {
    throw new Error('API key is missing. Please set the API_KEY environment variable.');
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const { topic, genre, level, count } = config;
  
  const generateImageForPrompt = async (prompt: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
        config: { responseModalities: [Modality.IMAGE] },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
      }
    }
    throw new Error(`Không thể tạo hình ảnh cho prompt: ${prompt}`);
  };

  if (genre === GameGenre.JIGSAW) {
    const prompt = `Một bức tranh nghệ thuật, đẹp mắt, theo phong cách tranh vẽ, chủ đề: ${topic}. Bức tranh nên phù hợp với ${level}. Hình ảnh phải là hình vuông.`;
    const imageUrl = await generateImageForPrompt(prompt);
    return { imageUrl };
  }
  
  if (genre === GameGenre.ESCAPE_ROOM) {
      const escapeRoomSchema = getEscapeRoomSchema();
      
      const escapeRoomPrompt = `Bạn là một nhà thiết kế câu đố và người kể chuyện bậc thầy. Hãy tạo một trò chơi phòng thoát hiểm mini dựa trên văn bản. Trò chơi phải có tiêu đề rõ ràng, kịch bản hấp dẫn và một chuỗi gồm ${count} câu đố liên kết với nhau. Quan trọng: Với MỖI câu đố, bạn PHẢI tạo một 'imagePrompt' (lời nhắc tạo ảnh) bằng tiếng Anh, mô tả ngắn gọn (dưới 20 từ) về cảnh quan của câu đố đó để AI tạo hình ảnh. Phong cách nghệ thuật phải nhất quán, ví dụ: 'digital painting, cinematic lighting, fantasy'. Tất cả các câu đố phải hoàn toàn dựa trên văn bản và có thể giải được chỉ bằng thông tin được cung cấp.`;

      const textGenerationPrompt = `
        Bạn là một chuyên gia tạo ra các trò chơi giáo dục thú vị và hấp dẫn.
        Nhiệm vụ của bạn là tạo nội dung cho một trò chơi Thoát hiểm dựa trên các thông số sau.
        ${escapeRoomPrompt}
        Đầu ra PHẢI là một đối tượng JSON hợp lệ tuân thủ nghiêm ngặt schema đã cung cấp.

        Thông số trò chơi:
        - Chủ đề: ${topic}
        - Đối tượng: ${level}
        - Số lượng câu đố: ${count}
        Hãy tạo nội dung trò chơi ngay bây giờ.
      `;
      
      const textResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: textGenerationPrompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: escapeRoomSchema,
          },
      });

      // FIX: Correctly type the data returned from the AI, which includes all puzzle fields plus `imagePrompt`.
      const textData = JSON.parse(textResponse.text.trim()) as Omit<EscapeRoomData, 'puzzles'> & { puzzles: (Omit<EscapeRoomPuzzle, 'id' | 'imageUrl'> & { imagePrompt: string })[] };
      
      // Generate all images in parallel
      const imagePromises = textData.puzzles.map(puzzle => generateImageForPrompt(puzzle.imagePrompt));
      const imageUrls = await Promise.all(imagePromises);

      // Combine text data with generated image URLs, excluding the imagePrompt to match the final type.
      const finalPuzzles = textData.puzzles.map((puzzle, index) => ({
          description: puzzle.description,
          clue: puzzle.clue,
          answer: puzzle.answer,
          feedback: puzzle.feedback,
          imageUrl: imageUrls[index],
      }));

      // FIX: Cast to 'unknown' first to bypass the incorrect type definition for EscapeRoomData['puzzles'] in types.ts.
      return {
          ...textData,
          puzzles: finalPuzzles,
      } as unknown as EscapeRoomData;
  }

  const { knowledgeBaseText, knowledgeBaseFile } = config;
  let schema;
  let gameTypeName;
  let gameSpecificPrompt = '';

  switch (genre) {
    case GameGenre.QUIZ:
      schema = getQuizSchema();
      gameTypeName = 'Trắc nghiệm';
      break;
    case GameGenre.MATCHING:
    case GameGenre.DRAG_AND_DROP_MATCHING:
      schema = getMatchingSchema();
      gameTypeName = 'Ghép nối';
      break;
    case GameGenre.FLASHCARDS:
      schema = getMatchingSchema();
      gameTypeName = 'Lật thẻ';
      break;
    case GameGenre.WORD_SEARCH:
      schema = getWordSearchSchema();
      gameTypeName = 'Tìm kiếm từ';
      gameSpecificPrompt = 'Tạo ra các từ đơn, không bao gồm khoảng trắng hay ký tự đặc biệt.';
      break;
    default:
      throw new Error(`Thể loại game không được hỗ trợ: ${genre}`);
  }
  
  let filePart: Part | null = null;
  if (knowledgeBaseFile) {
    console.log(`Uploading file: ${knowledgeBaseFile.name}`);
    const uploadResult = await ai.files.upload({
        file: knowledgeBaseFile,
    });
    console.log(`File uploaded. URI: ${uploadResult.uri}`);

    filePart = {
        fileData: {
            mimeType: uploadResult.mimeType,
            fileUri: uploadResult.uri,
        }
    };
  }
  
  const knowledgeBasePrompt = knowledgeBaseText?.trim()
  ? `
    Quan trọng: Nội dung game PHẢI được tạo dựa trên "Kho nội dung" sau đây. Chỉ sử dụng kiến thức bên ngoài nếu thông tin không có trong kho nội dung.
    Kho nội dung:
    ---
    ${knowledgeBaseText}
    ---
  `
  : '';
  
  const filePrompt = filePart
  ? `
    Quan trọng: Nội dung game PHẢI được tạo dựa trên nội dung của file đính kèm. Chỉ sử dụng kiến thức bên ngoài nếu thông tin không có trong file.
  `
  : '';

  const prompt = `
    Bạn là một chuyên gia tạo ra các trò chơi giáo dục thú vị và hấp dẫn.
    Nhiệm vụ của bạn là tạo nội dung cho một trò chơi ${gameTypeName} dựa trên các thông số sau.
    ${gameSpecificPrompt}
    Đầu ra PHẢI là một đối tượng JSON hợp lệ tuân thủ nghiêm ngặt schema đã cung cấp.

    Thông số trò chơi:
    - Chủ đề: ${topic}
    - Đối tượng: ${level}
    - Số lượng câu hỏi/cặp/từ: ${count}
    ${knowledgeBasePrompt}
    ${filePrompt}
    Hãy tạo nội dung trò chơi ngay bây giờ.
  `;
  
  const contents = filePart ? [filePart, { text: prompt }] : prompt;
  
  const modelName = genre === GameGenre.WORD_SEARCH ? 'gemini-2.5-pro' : 'gemini-2.5-flash';

  const response = await ai.models.generateContent({
    model: modelName,
    contents: contents,
    config: {
      responseMimeType: 'application/json',
      responseSchema: schema,
    },
  });

  try {
    const jsonText = response.text.trim();
    const parsedData = JSON.parse(jsonText);

    if (genre === GameGenre.WORD_SEARCH && 'words' in parsedData) {
        // AI returns words, we generate the grid.
        return createWordSearchGrid(parsedData.words);
    }

    return parsedData as GameData;
    // FIX: Added curly braces for the catch block
  } catch (error) {
    console.error('Lỗi phân tích JSON:', error);
    console.error('Phản hồi nhận được:', response.text);
    throw new Error('Không thể phân tích dữ liệu game từ phản hồi của AI.');
  }
};
