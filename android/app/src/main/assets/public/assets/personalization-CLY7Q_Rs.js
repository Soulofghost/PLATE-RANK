import { r as calculateMacroKcal } from "./nutrition-CnF_C6x5.js";
// src/lib/personalization.ts
var USER_PRODUCT_CATEGORIES = [
	"Protein",
	"Dairy",
	"Grains",
	"Nut butters",
	"Supplements",
	"Snacks",
	"Drinks",
	"Other"
];
var DEFAULT_COMPLETION_CRITERIA = {
	minMeals: 2,
	minKcal: 600,
	requireProteinTargetPct: 0,
	requireWaterTarget: false
};
var round1 = (n) => Math.round(n * 10) / 10;
var ZERO_PER_100G = {
	kcal: 0,
	proteinG: 0,
	carbsG: 0,
	fiberG: 0,
	sugarG: 0,
	fatG: 0,
	satFatG: 0,
	sodiumMg: 0,
	potassiumMg: 0,
	calciumMg: 0,
	ironMg: 0,
	vitaminCMg: 0,
	isWholeFood: true
};
var FOOD_PREP_PROFILES = [
	{
		key: "oatmeal",
		title: "Oatmeal",
		pattern: /\b(oats?|oatmeal|porridge|muesli)\b/i,
		question: "How did you prepare your oats?",
		liquids: [
			{
				id: "water",
				label: "Water",
				zeroCalorie: true,
				defaultQty: 200,
				defaultUnit: "ml",
				fallbackPer100g: ZERO_PER_100G
			},
			{
				id: "milk",
				label: "Milk",
				matchCategory: ["Dairy"],
				matchKeywords: [
					"milk",
					"toned",
					"dairy"
				],
				defaultQty: 200,
				defaultUnit: "ml",
				fallbackPer100g: {
					kcal: 60,
					proteinG: 3.2,
					carbsG: 4.8,
					fiberG: 0,
					sugarG: 4.8,
					fatG: 3.1,
					satFatG: 1.9,
					sodiumMg: 44,
					potassiumMg: 140,
					calciumMg: 120,
					ironMg: 0,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "milk_water",
				label: "Milk and water",
				matchCategory: ["Dairy"],
				matchKeywords: ["milk"],
				defaultQty: 100,
				defaultUnit: "ml",
				fallbackPer100g: {
					kcal: 60,
					proteinG: 3.2,
					carbsG: 4.8,
					fiberG: 0,
					sugarG: 4.8,
					fatG: 3.1,
					satFatG: 1.9,
					sodiumMg: 44,
					potassiumMg: 140,
					calciumMg: 120,
					ironMg: 0,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "yogurt",
				label: "Yogurt / curd",
				matchCategory: ["Dairy"],
				matchKeywords: [
					"yogurt",
					"curd",
					"dahi",
					"greek"
				],
				defaultQty: 120,
				defaultUnit: "g",
				fallbackPer100g: {
					kcal: 63,
					proteinG: 3.5,
					carbsG: 4.7,
					fiberG: 0,
					sugarG: 4.7,
					fatG: 3.3,
					satFatG: 2.1,
					sodiumMg: 46,
					potassiumMg: 155,
					calciumMg: 121,
					ironMg: 0,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "none",
				label: "No additional liquid",
				zeroCalorie: true,
				defaultQty: 0,
				defaultUnit: "ml",
				fallbackPer100g: ZERO_PER_100G
			}
		],
		toppings: [
			{
				id: "peanut_butter",
				label: "Peanut butter",
				matchCategory: ["Nut butters"],
				matchKeywords: ["peanut", "pb"],
				defaultQty: 15,
				unit: "g",
				fallbackPer100g: {
					kcal: 588,
					proteinG: 25,
					carbsG: 20,
					fiberG: 6,
					sugarG: 9,
					fatG: 50,
					satFatG: 10,
					sodiumMg: 17,
					potassiumMg: 649,
					calciumMg: 49,
					ironMg: 1.9,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "banana",
				label: "Banana",
				matchKeywords: ["banana"],
				defaultQty: 100,
				unit: "g",
				fallbackPer100g: {
					kcal: 89,
					proteinG: 1.1,
					carbsG: 22.8,
					fiberG: 2.6,
					sugarG: 12.2,
					fatG: .3,
					satFatG: .1,
					sodiumMg: 1,
					potassiumMg: 358,
					calciumMg: 5,
					ironMg: .3,
					vitaminCMg: 8.7,
					isWholeFood: true
				}
			},
			{
				id: "whey",
				label: "Protein powder",
				matchCategory: ["Protein", "Supplements"],
				matchKeywords: [
					"whey",
					"protein",
					"isolate"
				],
				defaultQty: 30,
				unit: "g",
				fallbackPer100g: {
					kcal: 390,
					proteinG: 78,
					carbsG: 8,
					fiberG: 1,
					sugarG: 3,
					fatG: 5,
					satFatG: 2.5,
					sodiumMg: 220,
					potassiumMg: 300,
					calciumMg: 400,
					ironMg: .5,
					vitaminCMg: 0,
					isWholeFood: false
				}
			},
			{
				id: "honey",
				label: "Honey",
				matchKeywords: ["honey"],
				defaultQty: 10,
				unit: "g",
				fallbackPer100g: {
					kcal: 304,
					proteinG: .3,
					carbsG: 82.4,
					fiberG: .2,
					sugarG: 82.1,
					fatG: 0,
					satFatG: 0,
					sodiumMg: 4,
					potassiumMg: 52,
					calciumMg: 6,
					ironMg: .4,
					vitaminCMg: .5,
					isWholeFood: true
				}
			},
			{
				id: "sugar",
				label: "Sugar",
				matchKeywords: ["sugar"],
				defaultQty: 10,
				unit: "g",
				fallbackPer100g: {
					kcal: 387,
					proteinG: 0,
					carbsG: 100,
					fiberG: 0,
					sugarG: 100,
					fatG: 0,
					satFatG: 0,
					sodiumMg: 0,
					potassiumMg: 0,
					calciumMg: 0,
					ironMg: 0,
					vitaminCMg: 0,
					isWholeFood: false
				}
			},
			{
				id: "chia",
				label: "Chia seeds",
				matchKeywords: ["chia"],
				defaultQty: 10,
				unit: "g",
				fallbackPer100g: {
					kcal: 486,
					proteinG: 16.5,
					carbsG: 42.1,
					fiberG: 34.4,
					sugarG: 0,
					fatG: 30.7,
					satFatG: 3.3,
					sodiumMg: 16,
					potassiumMg: 407,
					calciumMg: 631,
					ironMg: 7.7,
					vitaminCMg: 1.6,
					isWholeFood: true
				}
			},
			{
				id: "almonds",
				label: "Almonds",
				matchKeywords: ["almond"],
				defaultQty: 15,
				unit: "g",
				fallbackPer100g: {
					kcal: 579,
					proteinG: 21.2,
					carbsG: 21.6,
					fiberG: 12.5,
					sugarG: 4.4,
					fatG: 49.9,
					satFatG: 3.8,
					sodiumMg: 1,
					potassiumMg: 733,
					calciumMg: 269,
					ironMg: 3.7,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "raisins",
				label: "Raisins",
				matchKeywords: ["raisin"],
				defaultQty: 15,
				unit: "g",
				fallbackPer100g: {
					kcal: 299,
					proteinG: 3.1,
					carbsG: 79.2,
					fiberG: 3.7,
					sugarG: 59.2,
					fatG: .5,
					satFatG: .1,
					sodiumMg: 11,
					potassiumMg: 749,
					calciumMg: 50,
					ironMg: 1.9,
					vitaminCMg: 2.3,
					isWholeFood: true
				}
			},
			{
				id: "cocoa",
				label: "Cocoa powder",
				matchKeywords: ["cocoa"],
				defaultQty: 5,
				unit: "g",
				fallbackPer100g: {
					kcal: 228,
					proteinG: 19.6,
					carbsG: 57.9,
					fiberG: 37,
					sugarG: 1.8,
					fatG: 13.7,
					satFatG: 8.1,
					sodiumMg: 21,
					potassiumMg: 1524,
					calciumMg: 128,
					ironMg: 13.9,
					vitaminCMg: 0,
					isWholeFood: true
				}
			}
		]
	},
	{
		key: "protein_shake",
		title: "Protein shake",
		pattern: /\b(whey|protein\s*shake|protein\s*powder|isolate|mass\s*gainer|casein)\b/i,
		question: "What did you mix your protein shake with?",
		liquids: [
			{
				id: "water",
				label: "Water",
				zeroCalorie: true,
				defaultQty: 250,
				defaultUnit: "ml",
				fallbackPer100g: ZERO_PER_100G
			},
			{
				id: "milk",
				label: "Milk",
				matchCategory: ["Dairy"],
				matchKeywords: ["milk"],
				defaultQty: 250,
				defaultUnit: "ml",
				fallbackPer100g: {
					kcal: 60,
					proteinG: 3.2,
					carbsG: 4.8,
					fiberG: 0,
					sugarG: 4.8,
					fatG: 3.1,
					satFatG: 1.9,
					sodiumMg: 44,
					potassiumMg: 140,
					calciumMg: 120,
					ironMg: 0,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "yogurt",
				label: "Yogurt / curd",
				matchCategory: ["Dairy"],
				matchKeywords: ["yogurt", "curd"],
				defaultQty: 150,
				defaultUnit: "g",
				fallbackPer100g: {
					kcal: 63,
					proteinG: 3.5,
					carbsG: 4.7,
					fiberG: 0,
					sugarG: 4.7,
					fatG: 3.3,
					satFatG: 2.1,
					sodiumMg: 46,
					potassiumMg: 155,
					calciumMg: 121,
					ironMg: 0,
					vitaminCMg: 0,
					isWholeFood: true
				}
			}
		],
		toppings: [
			{
				id: "banana",
				label: "Banana",
				matchKeywords: ["banana"],
				defaultQty: 100,
				unit: "g",
				fallbackPer100g: {
					kcal: 89,
					proteinG: 1.1,
					carbsG: 22.8,
					fiberG: 2.6,
					sugarG: 12.2,
					fatG: .3,
					satFatG: .1,
					sodiumMg: 1,
					potassiumMg: 358,
					calciumMg: 5,
					ironMg: .3,
					vitaminCMg: 8.7,
					isWholeFood: true
				}
			},
			{
				id: "peanut_butter",
				label: "Peanut butter",
				matchCategory: ["Nut butters"],
				matchKeywords: ["peanut"],
				defaultQty: 15,
				unit: "g",
				fallbackPer100g: {
					kcal: 588,
					proteinG: 25,
					carbsG: 20,
					fiberG: 6,
					sugarG: 9,
					fatG: 50,
					satFatG: 10,
					sodiumMg: 17,
					potassiumMg: 649,
					calciumMg: 49,
					ironMg: 1.9,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "oats",
				label: "Oats",
				matchCategory: ["Grains"],
				matchKeywords: ["oat"],
				defaultQty: 30,
				unit: "g",
				fallbackPer100g: {
					kcal: 389,
					proteinG: 16.9,
					carbsG: 66.3,
					fiberG: 10.6,
					sugarG: 1,
					fatG: 6.9,
					satFatG: 1.2,
					sodiumMg: 2,
					potassiumMg: 429,
					calciumMg: 54,
					ironMg: 4.7,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "creatine",
				label: "Creatine (0 kcal)",
				matchCategory: ["Supplements"],
				matchKeywords: ["creatine"],
				defaultQty: 5,
				unit: "g",
				fallbackPer100g: ZERO_PER_100G
			}
		]
	},
	{
		key: "coffee",
		title: "Coffee",
		pattern: /\b(coffee|espresso|latte|cappuccino|americano)\b/i,
		question: "How did you take your coffee?",
		liquids: [{
			id: "black",
			label: "Black (water only)",
			zeroCalorie: true,
			defaultQty: 200,
			defaultUnit: "ml",
			fallbackPer100g: ZERO_PER_100G
		}, {
			id: "milk",
			label: "Milk",
			matchCategory: ["Dairy"],
			matchKeywords: ["milk"],
			defaultQty: 150,
			defaultUnit: "ml",
			fallbackPer100g: {
				kcal: 60,
				proteinG: 3.2,
				carbsG: 4.8,
				fiberG: 0,
				sugarG: 4.8,
				fatG: 3.1,
				satFatG: 1.9,
				sodiumMg: 44,
				potassiumMg: 140,
				calciumMg: 120,
				ironMg: 0,
				vitaminCMg: 0,
				isWholeFood: true
			}
		}],
		toppings: [
			{
				id: "sugar",
				label: "Sugar",
				matchKeywords: ["sugar"],
				defaultQty: 5,
				unit: "g",
				fallbackPer100g: {
					kcal: 387,
					proteinG: 0,
					carbsG: 100,
					fiberG: 0,
					sugarG: 100,
					fatG: 0,
					satFatG: 0,
					sodiumMg: 0,
					potassiumMg: 0,
					calciumMg: 0,
					ironMg: 0,
					vitaminCMg: 0,
					isWholeFood: false
				}
			},
			{
				id: "sweetener",
				label: "Zero-cal sweetener",
				matchKeywords: ["stevia", "sweetener"],
				defaultQty: 1,
				unit: "g",
				fallbackPer100g: ZERO_PER_100G
			},
			{
				id: "whey",
				label: "Protein powder",
				matchCategory: ["Protein"],
				matchKeywords: ["whey"],
				defaultQty: 15,
				unit: "g",
				fallbackPer100g: {
					kcal: 390,
					proteinG: 78,
					carbsG: 8,
					fiberG: 1,
					sugarG: 3,
					fatG: 5,
					satFatG: 2.5,
					sodiumMg: 220,
					potassiumMg: 300,
					calciumMg: 400,
					ironMg: .5,
					vitaminCMg: 0,
					isWholeFood: false
				}
			}
		]
	},
	{
		key: "cereal",
		title: "Cereal",
		pattern: /\b(cereal|cornflakes|granola|bran|chocos)\b/i,
		question: "What did you have with your cereal?",
		liquids: [
			{
				id: "milk",
				label: "Milk",
				matchCategory: ["Dairy"],
				matchKeywords: ["milk"],
				defaultQty: 200,
				defaultUnit: "ml",
				fallbackPer100g: {
					kcal: 60,
					proteinG: 3.2,
					carbsG: 4.8,
					fiberG: 0,
					sugarG: 4.8,
					fatG: 3.1,
					satFatG: 1.9,
					sodiumMg: 44,
					potassiumMg: 140,
					calciumMg: 120,
					ironMg: 0,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "yogurt",
				label: "Yogurt / curd",
				matchCategory: ["Dairy"],
				matchKeywords: ["yogurt", "curd"],
				defaultQty: 120,
				defaultUnit: "g",
				fallbackPer100g: {
					kcal: 63,
					proteinG: 3.5,
					carbsG: 4.7,
					fiberG: 0,
					sugarG: 4.7,
					fatG: 3.3,
					satFatG: 2.1,
					sodiumMg: 46,
					potassiumMg: 155,
					calciumMg: 121,
					ironMg: 0,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "none",
				label: "Dry / no liquid",
				zeroCalorie: true,
				defaultQty: 0,
				defaultUnit: "ml",
				fallbackPer100g: ZERO_PER_100G
			}
		],
		toppings: [
			{
				id: "banana",
				label: "Banana",
				defaultQty: 100,
				unit: "g",
				fallbackPer100g: {
					kcal: 89,
					proteinG: 1.1,
					carbsG: 22.8,
					fiberG: 2.6,
					sugarG: 12.2,
					fatG: .3,
					satFatG: .1,
					sodiumMg: 1,
					potassiumMg: 358,
					calciumMg: 5,
					ironMg: .3,
					vitaminCMg: 8.7,
					isWholeFood: true
				}
			},
			{
				id: "almonds",
				label: "Almonds",
				defaultQty: 15,
				unit: "g",
				fallbackPer100g: {
					kcal: 579,
					proteinG: 21.2,
					carbsG: 21.6,
					fiberG: 12.5,
					sugarG: 4.4,
					fatG: 49.9,
					satFatG: 3.8,
					sodiumMg: 1,
					potassiumMg: 733,
					calciumMg: 269,
					ironMg: 3.7,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "honey",
				label: "Honey",
				defaultQty: 10,
				unit: "g",
				fallbackPer100g: {
					kcal: 304,
					proteinG: .3,
					carbsG: 82.4,
					fiberG: .2,
					sugarG: 82.1,
					fatG: 0,
					satFatG: 0,
					sodiumMg: 4,
					potassiumMg: 52,
					calciumMg: 6,
					ironMg: .4,
					vitaminCMg: .5,
					isWholeFood: true
				}
			}
		]
	},
	{
		key: "sandwich",
		title: "Sandwich / Toast",
		pattern: /\b(sandwich|toast|bread)\b/i,
		question: "Add spreads or fillings to your sandwich/toast?",
		liquids: [{
			id: "none",
			label: "None / standard",
			zeroCalorie: true,
			defaultQty: 0,
			defaultUnit: "g",
			fallbackPer100g: ZERO_PER_100G
		}],
		toppings: [
			{
				id: "peanut_butter",
				label: "Peanut butter",
				matchCategory: ["Nut butters"],
				matchKeywords: ["peanut"],
				defaultQty: 15,
				unit: "g",
				fallbackPer100g: {
					kcal: 588,
					proteinG: 25,
					carbsG: 20,
					fiberG: 6,
					sugarG: 9,
					fatG: 50,
					satFatG: 10,
					sodiumMg: 17,
					potassiumMg: 649,
					calciumMg: 49,
					ironMg: 1.9,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "butter",
				label: "Butter",
				matchCategory: ["Dairy"],
				matchKeywords: ["butter"],
				defaultQty: 10,
				unit: "g",
				fallbackPer100g: {
					kcal: 717,
					proteinG: .9,
					carbsG: .1,
					fiberG: 0,
					sugarG: .1,
					fatG: 81,
					satFatG: 51,
					sodiumMg: 11,
					potassiumMg: 24,
					calciumMg: 24,
					ironMg: 0,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "cheese",
				label: "Cheese slice",
				matchCategory: ["Dairy"],
				matchKeywords: ["cheese"],
				defaultQty: 20,
				unit: "g",
				fallbackPer100g: {
					kcal: 330,
					proteinG: 20,
					carbsG: 3,
					fiberG: 0,
					sugarG: 2,
					fatG: 26,
					satFatG: 16,
					sodiumMg: 1e3,
					potassiumMg: 100,
					calciumMg: 650,
					ironMg: .2,
					vitaminCMg: 0,
					isWholeFood: false
				}
			},
			{
				id: "egg",
				label: "Boiled / fried egg (1)",
				defaultQty: 50,
				unit: "g",
				fallbackPer100g: {
					kcal: 155,
					proteinG: 12.6,
					carbsG: 1.1,
					fiberG: 0,
					sugarG: 1.1,
					fatG: 10.6,
					satFatG: 3.3,
					sodiumMg: 124,
					potassiumMg: 126,
					calciumMg: 50,
					ironMg: 1.2,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "veggies",
				label: "Mixed vegetables",
				defaultQty: 60,
				unit: "g",
				fallbackPer100g: {
					kcal: 25,
					proteinG: 1.2,
					carbsG: 4.5,
					fiberG: 2,
					sugarG: 2.2,
					fatG: .2,
					satFatG: 0,
					sodiumMg: 15,
					potassiumMg: 210,
					calciumMg: 25,
					ironMg: .6,
					vitaminCMg: 18,
					isWholeFood: true
				}
			}
		]
	},
	{
		key: "smoothie",
		title: "Smoothie",
		pattern: /\b(smoothie|milkshake|shake)\b/i,
		question: "Choose your smoothie base liquid:",
		liquids: [
			{
				id: "milk",
				label: "Milk",
				matchCategory: ["Dairy"],
				matchKeywords: ["milk"],
				defaultQty: 250,
				defaultUnit: "ml",
				fallbackPer100g: {
					kcal: 60,
					proteinG: 3.2,
					carbsG: 4.8,
					fiberG: 0,
					sugarG: 4.8,
					fatG: 3.1,
					satFatG: 1.9,
					sodiumMg: 44,
					potassiumMg: 140,
					calciumMg: 120,
					ironMg: 0,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "water",
				label: "Water",
				zeroCalorie: true,
				defaultQty: 250,
				defaultUnit: "ml",
				fallbackPer100g: ZERO_PER_100G
			},
			{
				id: "yogurt",
				label: "Yogurt / curd",
				matchCategory: ["Dairy"],
				matchKeywords: ["yogurt", "curd"],
				defaultQty: 150,
				defaultUnit: "g",
				fallbackPer100g: {
					kcal: 63,
					proteinG: 3.5,
					carbsG: 4.7,
					fiberG: 0,
					sugarG: 4.7,
					fatG: 3.3,
					satFatG: 2.1,
					sodiumMg: 46,
					potassiumMg: 155,
					calciumMg: 121,
					ironMg: 0,
					vitaminCMg: 0,
					isWholeFood: true
				}
			}
		],
		toppings: [
			{
				id: "banana",
				label: "Banana",
				defaultQty: 100,
				unit: "g",
				fallbackPer100g: {
					kcal: 89,
					proteinG: 1.1,
					carbsG: 22.8,
					fiberG: 2.6,
					sugarG: 12.2,
					fatG: .3,
					satFatG: .1,
					sodiumMg: 1,
					potassiumMg: 358,
					calciumMg: 5,
					ironMg: .3,
					vitaminCMg: 8.7,
					isWholeFood: true
				}
			},
			{
				id: "whey",
				label: "Protein powder",
				matchCategory: ["Protein"],
				matchKeywords: ["whey", "protein"],
				defaultQty: 30,
				unit: "g",
				fallbackPer100g: {
					kcal: 390,
					proteinG: 78,
					carbsG: 8,
					fiberG: 1,
					sugarG: 3,
					fatG: 5,
					satFatG: 2.5,
					sodiumMg: 220,
					potassiumMg: 300,
					calciumMg: 400,
					ironMg: .5,
					vitaminCMg: 0,
					isWholeFood: false
				}
			},
			{
				id: "peanut_butter",
				label: "Peanut butter",
				matchCategory: ["Nut butters"],
				matchKeywords: ["peanut"],
				defaultQty: 15,
				unit: "g",
				fallbackPer100g: {
					kcal: 588,
					proteinG: 25,
					carbsG: 20,
					fiberG: 6,
					sugarG: 9,
					fatG: 50,
					satFatG: 10,
					sodiumMg: 17,
					potassiumMg: 649,
					calciumMg: 49,
					ironMg: 1.9,
					vitaminCMg: 0,
					isWholeFood: true
				}
			},
			{
				id: "chia",
				label: "Chia seeds",
				defaultQty: 10,
				unit: "g",
				fallbackPer100g: {
					kcal: 486,
					proteinG: 16.5,
					carbsG: 42.1,
					fiberG: 34.4,
					sugarG: 0,
					fatG: 30.7,
					satFatG: 3.3,
					sodiumMg: 16,
					potassiumMg: 407,
					calciumMg: 631,
					ironMg: 7.7,
					vitaminCMg: 1.6,
					isWholeFood: true
				}
			}
		]
	}
];
function detectPrepProfile(foodName) {
	return FOOD_PREP_PROFILES.find((p) => p.pattern.test(foodName)) ?? null;
}
function matchSavedProducts(userProducts, categories, keywords) {
	return userProducts.filter((up) => {
		if (!up.isActive) return false;
		const catOk = categories?.length ? categories.includes(up.category) : false;
		const hay = `${up.customName} ${up.brand ?? ""} ${up.flavour ?? ""}`.toLowerCase();
		const kwOk = keywords?.length ? keywords.some((kw) => hay.includes(kw.toLowerCase())) : false;
		return catOk || kwOk;
	});
}
function userProductToTemplateIngredient(up, overrideQty, preparationRole) {
	const n = up.nutritionPer100gJson ?? {};
	const qty = overrideQty && overrideQty > 0 ? overrideQty : up.preferredServingQty || 100;
	const p = Number(n.protein_g ?? 0);
	const c = Number(n.carbs_g ?? 0);
	const fib = Number(n.fiber_g ?? 0);
	const f = Number(n.fat_g ?? 0);
	const kcal = typeof n.kcal === "number" && Number.isFinite(n.kcal) ? n.kcal : calculateMacroKcal(p, c, f, fib);
	return {
		id: `up-${up.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
		refType: up.productId ? "product" : "user_product",
		productId: up.productId,
		userProductId: up.id,
		name: up.brand ? `${up.brand} ${up.customName}` : up.customName,
		brand: up.brand,
		quantity: qty,
		unit: up.preferredServingUnit || "g",
		estimatedGrams: qty,
		preparationRole: preparationRole ?? null,
		per100g: {
			kcal,
			proteinG: p,
			carbsG: c,
			fiberG: fib,
			sugarG: Number(n.sugars_g ?? 0),
			fatG: f,
			satFatG: Number(n.sat_fat_g ?? 0),
			sodiumMg: Number(n.sodium_mg ?? 0),
			potassiumMg: Number(n.potassium_mg ?? 0),
			calciumMg: Number(n.calcium_mg ?? 0),
			ironMg: Number(n.iron_mg ?? 0),
			vitaminCMg: Number(n.vitamin_c_mg ?? 0),
			isWholeFood: true
		}
	};
}
function sumTemplateIngredients(ingredients) {
	let kcal = 0;
	let proteinG = 0;
	let carbsG = 0;
	let fiberG = 0;
	let sugarG = 0;
	let fatG = 0;
	let satFatG = 0;
	let sodiumMg = 0;
	let potassiumMg = 0;
	let calciumMg = 0;
	let ironMg = 0;
	let vitaminCMg = 0;
	for (const ing of ingredients) {
		const scale = Math.max(0, ing.estimatedGrams) / 100;
		const p = ing.per100g;
		kcal += p.kcal * scale;
		proteinG += p.proteinG * scale;
		carbsG += p.carbsG * scale;
		fiberG += p.fiberG * scale;
		sugarG += p.sugarG * scale;
		fatG += p.fatG * scale;
		satFatG += p.satFatG * scale;
		sodiumMg += p.sodiumMg * scale;
		potassiumMg += p.potassiumMg * scale;
		calciumMg += p.calciumMg * scale;
		ironMg += p.ironMg * scale;
		vitaminCMg += p.vitaminCMg * scale;
	}
	return {
		kcal: Math.round(kcal),
		proteinG: round1(proteinG),
		carbsG: round1(carbsG),
		fiberG: round1(fiberG),
		sugarG: round1(sugarG),
		fatG: round1(fatG),
		satFatG: round1(satFatG),
		sodiumMg: Math.round(sodiumMg),
		potassiumMg: Math.round(potassiumMg),
		calciumMg: Math.round(calciumMg),
		ironMg: round1(ironMg),
		vitaminCMg: round1(vitaminCMg)
	};
}
function templateIngredientsToEditableItems(ingredients, preparationMethod) {
	return ingredients.map((ing) => {
		const scale = Math.max(0, ing.estimatedGrams) / 100;
		const p = ing.per100g;
		const proteinG = round1(p.proteinG * scale);
		const carbsG = round1(p.carbsG * scale);
		const fiberG = round1(p.fiberG * scale);
		const fatG = round1(p.fatG * scale);
		const kcal = Math.round(p.kcal * scale);
		const unit = ing.unit === "ml" ? "ml" : "g";
		return {
			id: ing.id,
			name: ing.name,
			localName: ing.preparationRole ?? preparationMethod ?? ing.brand ?? null,
			householdUnit: unit,
			householdQty: ing.quantity,
			estimatedGrams: ing.estimatedGrams,
			kcal,
			proteinG,
			carbsG,
			fiberG,
			sugarG: round1(p.sugarG * scale),
			fatG,
			satFatG: round1(p.satFatG * scale),
			sodiumMg: Math.round(p.sodiumMg * scale),
			potassiumMg: Math.round(p.potassiumMg * scale),
			calciumMg: Math.round(p.calciumMg * scale),
			ironMg: round1(p.ironMg * scale),
			vitaminCMg: round1(p.vitaminCMg * scale),
			isWholeFood: Boolean(p.isWholeFood),
			confidence: ing.refType === "product" || ing.refType === "user_product" ? "high" : "medium",
			source: ing.refType === "product" ? "openfoodfacts" : "manual"
		};
	});
}
function parseCsvLine(line) {
	const result = [];
	let cur = "";
	let inQuotes = false;
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (ch === "\"") {
			if (inQuotes && line[i + 1] === "\"") {
				cur += "\"";
				i++;
			} else inQuotes = !inQuotes;
		} else if (ch === "," && !inQuotes) {
			result.push(cur.trim());
			cur = "";
		} else cur += ch;
	}
	result.push(cur.trim());
	return result;
}
var VALID_MEAL_TYPES = [
	"breakfast",
	"lunch",
	"dinner",
	"snack",
	"pre_workout",
	"post_workout"
];
function parseMealsCsv(text, existingKeys = /* @__PURE__ */ new Set()) {
	const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
	if (lines.length < 2) return {
		rows: [],
		errors: ["CSV must include a header row and at least one data row."]
	};
	const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, "_"));
	const col = (...names) => headers.findIndex((h) => names.includes(h));
	const iDate = col("date", "meal_date");
	const iType = col("meal_type", "type", "slot");
	const iTitle = col("meal_title", "title", "name", "meal");
	const iKcal = col("kcal", "calories", "energy");
	if (iDate < 0 || iTitle < 0 || iKcal < 0) return {
		rows: [],
		errors: ["Missing required columns: date, meal_title (or name), and kcal (or calories)."]
	};
	const iP = col("protein_g", "protein");
	const iC = col("carbs_g", "carbs", "carbohydrates");
	const iFib = col("fiber_g", "fiber");
	const iSug = col("sugar_g", "sugar", "sugars");
	const iF = col("fat_g", "fat");
	const iSat = col("sat_fat_g", "saturated_fat");
	const iSod = col("sodium_mg", "sodium");
	const iRest = col("restaurant_cooked");
	const iOil = col("oil_ghee_tbsp");
	const rows = [];
	const errors = [];
	for (let i = 1; i < lines.length; i++) {
		const vals = parseCsvLine(lines[i]);
		const date = (vals[iDate] ?? "").slice(0, 10);
		if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
			errors.push(`Row ${i + 1}: invalid date "${vals[iDate] ?? ""}" (expected YYYY-MM-DD).`);
			continue;
		}
		const rawType = (vals[iType] ?? "lunch").toLowerCase().replace(/[\s-]+/g, "_");
		const mealType = VALID_MEAL_TYPES.includes(rawType) ? rawType : "snack";
		const mealTitle = (vals[iTitle] ?? "").trim();
		const kcal = Number(vals[iKcal] ?? 0);
		if (!mealTitle || !Number.isFinite(kcal) || kcal < 0) {
			errors.push(`Row ${i + 1}: missing meal title or invalid calories.`);
			continue;
		}
		const dupKey = `${date}|${mealType}|${mealTitle.toLowerCase()}|${Math.round(kcal)}`;
		rows.push({
			date,
			mealType,
			mealTitle: mealTitle.slice(0, 160),
			kcal: Math.round(kcal),
			proteinG: Math.max(0, Number(vals[iP] ?? 0) || 0),
			carbsG: Math.max(0, Number(vals[iC] ?? 0) || 0),
			fiberG: Math.max(0, Number(vals[iFib] ?? 0) || 0),
			sugarG: Math.max(0, Number(vals[iSug] ?? 0) || 0),
			fatG: Math.max(0, Number(vals[iF] ?? 0) || 0),
			satFatG: Math.max(0, Number(vals[iSat] ?? 0) || 0),
			sodiumMg: Math.max(0, Number(vals[iSod] ?? 0) || 0),
			isRestaurantCooked: String(vals[iRest] ?? "").toLowerCase() === "true",
			oilGheeTbsp: Math.max(0, Number(vals[iOil] ?? 0) || 0),
			isDuplicate: existingKeys.has(dupKey)
		});
	}
	return {
		rows,
		errors
	};
}
function parseWeightsCsv(text, existingDates = /* @__PURE__ */ new Set()) {
	const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
	if (lines.length < 2) return {
		rows: [],
		errors: ["CSV must include a header row and at least one data row."]
	};
	const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, "_"));
	const col = (...names) => headers.findIndex((h) => names.includes(h));
	const iDate = col("date", "checkin_date");
	const iWeight = col("weight_kg", "weight");
	if (iDate < 0 || iWeight < 0) return {
		rows: [],
		errors: ["Missing required columns: date and weight_kg (or weight)."]
	};
	const iSteps = col("steps");
	const iNotes = col("notes");
	const rows = [];
	const errors = [];
	for (let i = 1; i < lines.length; i++) {
		const vals = parseCsvLine(lines[i]);
		const date = (vals[iDate] ?? "").slice(0, 10);
		const weightKg = Number(vals[iWeight]);
		if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(weightKg) || weightKg < 25 || weightKg > 350) {
			errors.push(`Row ${i + 1}: invalid date or weight.`);
			continue;
		}
		const stepsRaw = iSteps >= 0 ? Number(vals[iSteps]) : NaN;
		rows.push({
			date,
			weightKg: round1(weightKg),
			steps: Number.isFinite(stepsRaw) && stepsRaw >= 0 ? Math.round(stepsRaw) : null,
			notes: iNotes >= 0 && vals[iNotes] ? vals[iNotes].slice(0, 300) : null,
			isDuplicate: existingDates.has(date)
		});
	}
	return {
		rows,
		errors
	};
}
export { parseMealsCsv as a, templateIngredientsToEditableItems as c, matchSavedProducts as i, userProductToTemplateIngredient as l, USER_PRODUCT_CATEGORIES as n, parseWeightsCsv as o, detectPrepProfile as r, sumTemplateIngredients as s, DEFAULT_COMPLETION_CRITERIA as t };
