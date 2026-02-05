const anthropic = require('../config/claude');

// Saate göre öğün tipi belirle
const getMealType = () => {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 10) return 'breakfast';
  if (hour >= 10 && hour < 14) return 'lunch';
  if (hour >= 14 && hour < 17) return 'snack';
  if (hour >= 17 && hour < 21) return 'dinner';
  return 'snack';
};

// Yemek analizi
exports.analyzeMeal = async (req, res) => {
  try {
    const { description, imageBase64 } = req.body;

    if (!description && !imageBase64) {
      return res.status(400).json({ error: 'Açıklama veya fotoğraf gerekli' });
    }

    // Claude'a gönderilecek mesaj
    let messages = [];
    let content = [];

    // Fotoğraf varsa ekle
    if (imageBase64) {
      content.push({
        type: 'image',
        source: {
          type: 'base64',
          media_type: 'image/jpeg',
          data: imageBase64.replace(/^data:image\/\w+;base64,/, '')
        }
      });
    }

    // Metin promptu
    const textPrompt = description
      ? `Kullanıcı şunu yedi: "${description}". Bu yemeğin besin değerlerini analiz et.`
      : 'Bu fotoğraftaki yemeği analiz et ve besin değerlerini hesapla.';

    content.push({
      type: 'text',
      text: `${textPrompt}

SADECE aşağıdaki JSON formatında yanıt ver, başka hiçbir şey yazma:

{
  "name": "Yemeğin adı (Türkçe)",
  "calories": sayı,
  "protein": sayı,
  "carbs": sayı,
  "fat": sayı,
  "portion": "porsiyon açıklaması",
  "confidence": 0-100 arası güven oranı
}

Eğer yemeği tanıyamıyorsan veya fotoğraf net değilse:
{
  "error": true,
  "message": "Tanınamadı"
}`
    });

    messages.push({
      role: 'user',
      content: content
    });

    // Claude Haiku'ya istek
    const response = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 500,
      messages: messages
    });

    // Yanıtı parse et
    const responseText = response.content[0].text.trim();

    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      // JSON parse edilemezse hata döndür
      return res.status(200).json({
        success: false,
        error: 'Analiz yapılamadı'
      });
    }

    // Hata kontrolü
    if (result.error) {
      return res.status(200).json({
        success: false,
        error: result.message || 'Tanınamadı'
      });
    }

    // Başarılı yanıt
    res.json({
      success: true,
      data: {
        name: result.name,
        calories: Math.round(result.calories) || 0,
        protein: Math.round(result.protein) || 0,
        carbs: Math.round(result.carbs) || 0,
        fat: Math.round(result.fat) || 0,
        portion: result.portion || '1 porsiyon',
        confidence: result.confidence || 80,
        meal_type: getMealType()
      }
    });

  } catch (error) {
    console.error('AI Analysis Error:', error);
    res.status(500).json({
      success: false,
      error: 'Analiz sırasında hata oluştu'
    });
  }
};
