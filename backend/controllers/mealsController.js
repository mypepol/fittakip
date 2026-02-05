const supabase = require('../config/supabase');

// Bugünün tarihini al (YYYY-MM-DD)
const getToday = () => {
  return new Date().toISOString().split('T')[0];
};

// Günün öğünlerini getir
exports.getTodayMeals = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('meals')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('date', getToday())
      .order('created_at', { ascending: true });

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    console.error('Get today meals error:', error);
    res.status(500).json({ success: false, error: 'Öğünler getirilemedi' });
  }
};

// Belirli tarihin öğünlerini getir
exports.getMealsByDate = async (req, res) => {
  try {
    const { date } = req.params;

    const { data, error } = await supabase
      .from('meals')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('date', date)
      .order('created_at', { ascending: true });

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    console.error('Get meals by date error:', error);
    res.status(500).json({ success: false, error: 'Öğünler getirilemedi' });
  }
};

// Yeni öğün ekle
exports.addMeal = async (req, res) => {
  try {
    const { description, calories, protein, carbs, fat, meal_type, image_url } = req.body;

    const { data, error } = await supabase
      .from('meals')
      .insert({
        user_id: req.user.id,
        date: getToday(),
        description,
        calories: calories || 0,
        protein: protein || 0,
        carbs: carbs || 0,
        fat: fat || 0,
        meal_type: meal_type || 'snack',
        image_url
      })
      .select()
      .single();

    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    console.error('Add meal error:', error);
    res.status(500).json({ success: false, error: 'Öğün eklenemedi' });
  }
};

// Öğün sil
exports.deleteMeal = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('meals')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) throw error;

    res.json({ success: true, message: 'Öğün silindi' });
  } catch (error) {
    console.error('Delete meal error:', error);
    res.status(500).json({ success: false, error: 'Öğün silinemedi' });
  }
};

// Günlük özet
exports.getTodaySummary = async (req, res) => {
  try {
    const { data: meals, error: mealsError } = await supabase
      .from('meals')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('date', getToday());

    if (mealsError) throw mealsError;

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('daily_calories, daily_protein, daily_carbs, daily_fat, streak')
      .eq('user_id', req.user.id)
      .single();

    if (profileError) throw profileError;

    // Toplamları hesapla
    const totals = meals.reduce((acc, meal) => ({
      calories: acc.calories + (meal.calories || 0),
      protein: acc.protein + (meal.protein || 0),
      carbs: acc.carbs + (meal.carbs || 0),
      fat: acc.fat + (meal.fat || 0)
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

    res.json({
      success: true,
      data: {
        date: getToday(),
        consumed: totals,
        targets: {
          calories: profile.daily_calories,
          protein: profile.daily_protein,
          carbs: profile.daily_carbs,
          fat: profile.daily_fat
        },
        remaining: {
          calories: profile.daily_calories - totals.calories,
          protein: profile.daily_protein - totals.protein,
          carbs: profile.daily_carbs - totals.carbs,
          fat: profile.daily_fat - totals.fat
        },
        meals: meals,
        streak: profile.streak || 0
      }
    });
  } catch (error) {
    console.error('Get today summary error:', error);
    res.status(500).json({ success: false, error: 'Özet getirilemedi' });
  }
};

// Sık yenenleri getir
exports.getFrequentMeals = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    // Son 30 günün tarihini hesapla
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data, error } = await supabase
      .from('meals')
      .select('description, calories, protein, carbs, fat, meal_type')
      .eq('user_id', req.user.id)
      .gte('date', thirtyDaysAgo.toISOString().split('T')[0])
      .not('description', 'is', null);

    if (error) throw error;

    // Gruplayıp say
    const frequency = {};
    data.forEach(meal => {
      if (!meal.description) return;
      const key = meal.description.toLowerCase().trim();
      if (!frequency[key]) {
        frequency[key] = {
          description: meal.description,
          calories: meal.calories || 0,
          protein: meal.protein || 0,
          carbs: meal.carbs || 0,
          fat: meal.fat || 0,
          meal_type: meal.meal_type || 'snack',
          count: 0
        };
      }
      frequency[key].count++;
    });

    // En çok yenenleri sırala
    const sorted = Object.values(frequency)
      .sort((a, b) => b.count - a.count)
      .slice(0, parseInt(limit));

    res.json({ success: true, data: sorted });
  } catch (error) {
    console.error('Get frequent meals error:', error);
    res.status(500).json({ success: false, error: 'Sık yenenler getirilemedi' });
  }
};

// Haftalık özet
exports.getWeeklySummary = async (req, res) => {
  try {
    // Son 7 günün tarihlerini hesapla
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      dates.push(date.toISOString().split('T')[0]);
    }

    const { data: meals, error } = await supabase
      .from('meals')
      .select('*')
      .eq('user_id', req.user.id)
      .in('date', dates);

    if (error) throw error;

    const { data: profile } = await supabase
      .from('profiles')
      .select('daily_calories, daily_protein, daily_carbs, daily_fat')
      .eq('user_id', req.user.id)
      .single();

    // Günlük bazda grupla
    const dailyData = dates.map(date => {
      const dayMeals = meals.filter(m => m.date === date);
      const totals = dayMeals.reduce((acc, meal) => ({
        calories: acc.calories + (meal.calories || 0),
        protein: acc.protein + (meal.protein || 0),
        carbs: acc.carbs + (meal.carbs || 0),
        fat: acc.fat + (meal.fat || 0)
      }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

      const goalMet = totals.calories >= (profile.daily_calories * 0.8) &&
                      totals.calories <= (profile.daily_calories * 1.2);

      return {
        date,
        ...totals,
        goalMet,
        mealCount: dayMeals.length
      };
    });

    // Haftalık ortalamalar
    const weeklyAvg = {
      calories: Math.round(dailyData.reduce((a, d) => a + d.calories, 0) / 7),
      protein: Math.round(dailyData.reduce((a, d) => a + d.protein, 0) / 7),
      carbs: Math.round(dailyData.reduce((a, d) => a + d.carbs, 0) / 7),
      fat: Math.round(dailyData.reduce((a, d) => a + d.fat, 0) / 7)
    };

    res.json({
      success: true,
      data: {
        days: dailyData,
        average: weeklyAvg,
        targets: {
          calories: profile.daily_calories,
          protein: profile.daily_protein,
          carbs: profile.daily_carbs,
          fat: profile.daily_fat
        },
        daysOnGoal: dailyData.filter(d => d.goalMet).length
      }
    });
  } catch (error) {
    console.error('Get weekly summary error:', error);
    res.status(500).json({ success: false, error: 'Haftalık özet getirilemedi' });
  }
};
