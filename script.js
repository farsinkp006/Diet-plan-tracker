// Constants & Data
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const DIET_DATA = {
    veg: {
        breakfast: [
            "Puttu & Kadala Curry",
            "Idiyappam & Veg Stew",
            "Appam & Sweet Coconut Milk",
            "2 Dosa & Sambar, Chutney",
            "Oats with Fruits & Nuts",
            "Upma & Banana",
            "Ragi Puttu & Cherupayar"
        ],
        lunch: [
            "Brown Rice, Sambar, Avial, Thoran",
            "Chappathi & Veg Kurma",
            "Kanji, Payar, Chammanthi",
            "Veg Pulao & Raita",
            "Brown Rice, Moru Curry, Mezhukkupuratti",
            "Quinoa & Mixed Veg Curry",
            "2 Chappathi & Paneer Masala"
        ],
        dinner: [
            "2 Chappathi & Dal Curry",
            "Oats Porridge",
            "2 Wheat Dosa & Tomato Chutney",
            "1 Appam & Mushroom Stew",
            "Salad & Tofu/Paneer Tikka",
            "Rice Soup (Kanji) & Green Gram",
            "Broken Wheat Uppuma & Curd"
        ]
    },
    nonveg: {
        breakfast: [
            "Puttu & Egg Roast",
            "Appam & Chicken Stew",
            "Idiyappam & Mutta Curry",
            "2 Dosa & Omelette",
            "Whole Wheat Bread & 2 Boiled Eggs",
            "Upma & Banana",
            "Oats with Milk & Nuts"
        ],
        lunch: [
            "Brown Rice & Fish Curry (Meen Curry)",
            "2 Chappathi & Chicken Curry",
            "Brown Rice, Sambar, Fish Fry (Mathi/Ayala)",
            "Chicken Biryani (Low Oil, 1 Plate)",
            "Brown Rice & Beef Ularthiyathu (Small Portion)",
            "Quinoa & Grilled Chicken",
            "Kanji, Payar & Omelette"
        ],
        dinner: [
            "2 Chappathi & Chicken Roast",
            "1 Appam & Fish Moilee",
            "Grilled Chicken & Veg Salad",
            "2 Wheat Dosa & Fish Curry",
            "2 Chappathi & Egg Curry",
            "Oats & 2 Boiled Eggs",
            "Mixed Veg Soup & Chicken Tikka"
        ]
    }
};

// Elements
const form = document.getElementById('diet-form');
const inputSection = document.getElementById('input-section');
const resultSection = document.getElementById('result-section');
const btnReset = document.getElementById('reset-btn');

const resCalories = document.getElementById('res-calories');
const resWater = document.getElementById('res-water');
const planBody = document.getElementById('plan-body');
const groceryList = document.getElementById('grocery-list');

// Handlers
form.addEventListener('submit', function(e) {
    e.preventDefault();

    // 1. Get Values
    const age = parseInt(document.getElementById('age').value);
    const weight = parseFloat(document.getElementById('weight').value);
    const activityMultiplier = parseFloat(document.getElementById('activity').value);
    
    const preferenceNode = document.querySelector('input[name="preference"]:checked');
    const preference = preferenceNode ? preferenceNode.value : 'nonveg';
    
    const paceNode = document.querySelector('input[name="pace"]:checked');
    const pace = paceNode ? paceNode.value : 'normal';

    // 2. Calculations
    // Simplified specific Calorie Calc: Maintenance = Weight(kg) * 22 * Activity 
    let maintenanceCals = weight * 22 * activityMultiplier;
    
    // Pace deductions
    let calorieDeficit = 500; // Normal
    if (pace === 'slow') calorieDeficit = 250;
    if (pace === 'fast') calorieDeficit = 750;

    let targetCals = Math.round(maintenanceCals - calorieDeficit);

    // Safety check - never prescribe dangerously low calories
    if (targetCals < 1200) {
        targetCals = 1200;
    }

    // Water Calc: 0.035L per kg of body weight
    let waterLiters = weight * 0.035;
    // Cap at reasonable amount (e.g. 5 Liters)
    if (waterLiters > 5) waterLiters = 5;

    // 3. Render Results container
    resCalories.innerText = targetCals;
    resWater.innerText = waterLiters.toFixed(1) + 'L';

    // Generate weekly plan
    planBody.innerHTML = '';
    
    const meals = DIET_DATA[preference];
    const weeklyMealsList = [];

    DAYS.forEach(day => {
        // Pick a random dish for each meal
        const randBgDay = meals.breakfast[Math.floor(Math.random() * meals.breakfast.length)];
        const randLDay = meals.lunch[Math.floor(Math.random() * meals.lunch.length)];
        const randDDay = meals.dinner[Math.floor(Math.random() * meals.dinner.length)];
        
        weeklyMealsList.push(randBgDay, randLDay, randDDay);

        const row = document.createElement('div');
        row.className = 'plan-row';
        row.innerHTML = `
            <div><span class="day-badge">${day}</span></div>
            <div data-label="Breakfast">${randBgDay}</div>
            <div data-label="Lunch">${randLDay}</div>
            <div data-label="Dinner">${randDDay}</div>
        `;
        planBody.appendChild(row);
    });

    // Populate Grocery List
    const groceries = generateGroceryList(weeklyMealsList);
    groceryList.innerHTML = groceries.map(g => `<li>${g}</li>`).join('');

    // 4. Smooth Transition
    inputSection.classList.remove('active');
    setTimeout(() => {
        inputSection.style.display = 'none';
        resultSection.style.display = 'block';
        // Trigger reflow to apply animation
        void resultSection.offsetWidth;
        resultSection.classList.add('active');
    }, 400); // Wait for fade out
});

btnReset.addEventListener('click', () => {
    // Smooth transition back
    resultSection.classList.remove('active');
    setTimeout(() => {
        resultSection.style.display = 'none';
        inputSection.style.display = 'block';
        void inputSection.offsetWidth;
        inputSection.classList.add('active');
    }, 400);
});

// Helper function to extract grocery list from generated meals
function generateGroceryList(weeklyMeals) {
    const groceries = new Set();
    
    // Base items always needed
    groceries.add("Cooking Oil (Coconut or Coconut/Olive mix)");
    groceries.add("Onions, Tomatoes, Green Chillies, Ginger, Garlic");
    groceries.add("Spices (Pepper, Turmeric, Coriander, Chilli Powder)");
    groceries.add("Fresh Coconut / Coconut Milk");
    
    const allMealsStr = weeklyMeals.join(" ").toLowerCase();

    // Carbs
    if (allMealsStr.includes("puttu") || allMealsStr.includes("appam") || allMealsStr.includes("idiyappam")) groceries.add("Roasted Rice Powder (for Puttu/Appam)");
    if (allMealsStr.includes("dosa") || allMealsStr.includes("idli")) groceries.add("Dosa/Idli Batter (Rice & Urad Dal)");
    if (allMealsStr.includes("oats")) groceries.add("Rolled Oats");
    if (allMealsStr.includes("upma")) groceries.add("Rava (Semolina)");
    if (allMealsStr.includes("ragi")) groceries.add("Ragi Powder");
    if (allMealsStr.includes("brown rice") || allMealsStr.includes("kanji") || allMealsStr.includes("biryani") || allMealsStr.includes("pulao")) groceries.add("Brown Rice or Matta Rice");
    if (allMealsStr.includes("chappathi") || allMealsStr.includes("wheat")) groceries.add("Whole Wheat Flour (Atta)");
    if (allMealsStr.includes("quinoa")) groceries.add("Quinoa");
    if (allMealsStr.includes("bread")) groceries.add("Whole Wheat Bread");

    // Proteins / Veggies / Add-ons
    if (allMealsStr.includes("kadala")) groceries.add("Black Chickpeas (Kadala)");
    if (allMealsStr.includes("payar") || allMealsStr.includes("cherupayar") || allMealsStr.includes("green gram")) groceries.add("Green Gram (Cherupayar)");
    if (allMealsStr.includes("sambar") || allMealsStr.includes("dal")) groceries.add("Toor Dal / Masoor Dal");
    if (allMealsStr.includes("moru") || allMealsStr.includes("curd") || allMealsStr.includes("raita")) groceries.add("Curd / Yogurt");
    if (allMealsStr.includes("avial") || allMealsStr.includes("thoran") || allMealsStr.includes("stew") || allMealsStr.includes("veg")) groceries.add("Mixed Vegetables (Carrot, Beans, Potato, Drumstick, Yam)");
    if (allMealsStr.includes("paneer")) groceries.add("Paneer");
    if (allMealsStr.includes("tofu")) groceries.add("Tofu");
    if (allMealsStr.includes("mushroom")) groceries.add("Mushrooms");
    if (allMealsStr.includes("fruits") || allMealsStr.includes("banana")) groceries.add("Fresh Fruits / Bananas");
    if (allMealsStr.includes("nuts")) groceries.add("Mixed Nuts (Almonds, Walnuts)");

    // Nonveg
    if (allMealsStr.includes("chicken")) groceries.add("Fresh Chicken");
    if (allMealsStr.includes("egg") || allMealsStr.includes("mutta") || allMealsStr.includes("omelette")) groceries.add("Eggs");
    if (allMealsStr.includes("fish") || allMealsStr.includes("mathi") || allMealsStr.includes("ayala") || allMealsStr.includes("meen")) groceries.add("Fresh Fish (e.g., Sardines, Mackerel)");
    if (allMealsStr.includes("beef")) groceries.add("Lean Beef");

    return Array.from(groceries);
}
