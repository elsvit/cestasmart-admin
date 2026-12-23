import { EPreparationMethod, ECuisine, ECourse, EDietaryCategory, EMealTime } from '~/types/IDish';

export const COURSE = [
  {
    id: ECourse.APPETIZERS,
    name: 'Appetizers / Starters',
    examples: ['Bruschetta', 'Spring rolls', 'Deviled eggs'],
  },
  {
    id: ECourse.SOUPS,
    name: 'Soups',
    examples: ['Tomato soup', 'Miso soup', 'Chowder'],
  },
  {
    id: ECourse.SALADS,
    name: 'Salads',
    examples: ['Caesar salad', 'Greek salad', 'Potato salad'],
  },
  {
    id: ECourse.MAIN_COURSES,
    name: 'Main Courses',
    examples: ['Grilled chicken', 'Lasagna', 'Curry'],
  },
  {
    id: ECourse.SIDE_DISHES,
    name: 'Side Dishes',
    examples: ['Mashed potatoes', 'Steamed vegetables', 'Rice'],
  },
  {
    id: ECourse.DESSERTS,
    name: 'Desserts',
    examples: ['Cheesecake', 'Ice cream', 'Brownies'],
  },
  {
    id: ECourse.BEVERAGES,
    name: 'Beverages',
    examples: ['Smoothies', 'Cocktails', 'Tea'],
  },
  {
    id: ECourse.OTHER,
    name: 'Other',
    examples: ['Other'],
  },
];

export const PREPARATION_METHOD = [
  {
    id: EPreparationMethod.GRILLED,
    name: 'Grilled',
    examples: ['Kebabs', 'Grilled vegetables'],
  },
  {
    id: EPreparationMethod.FRIED,
    name: 'Fried',
    examples: ['Fried rice', 'Onion rings'],
  },
  {
    id: EPreparationMethod.BAKED,
    name: 'Baked',
    examples: ['Casseroles', 'Baked ziti'],
  },
  {
    id: EPreparationMethod.STEAMED,
    name: 'Steamed',
    examples: ['Dim sum', 'Steamed fish'],
  },
  {
    id: EPreparationMethod.BOILED,
    name: 'Boiled',
    examples: ['Pasta', 'Boiled eggs'],
  },
  {
    id: EPreparationMethod.RAW,
    name: 'Raw',
    examples: ['Sushi', 'Ceviche', 'Salads'],
  },
  {
    id: EPreparationMethod.OTHER,
    name: 'Other',
    examples: ['Other'],
  },
];

export const CUISINE = [
  {
    id: ECuisine.SPANISH,
    name: 'Spanish',
    examples: ['Paella, Tortilla, Gazpacho'],
  },
  {
    id: ECuisine.ITALIAN,
    name: 'Italian',
    examples: ['Pasta', 'Risotto', 'Pizza'],
  },
  {
    id: ECuisine.FRENCH,
    name: 'French',
    examples: ['Coq au vin', 'Ratatouille', 'Quiche'],
  },
  {
    id: ECuisine.MEXICAN,
    name: 'Mexican',
    examples: ['Tacos', 'Enchiladas', 'Guacamole'],
  },
  {
    id: ECuisine.UKRANIAN,
    name: 'Ukraininan',
    examples: ['Borshch', 'Varenyky', 'Syrnyky'],
  },
  {
    id: ECuisine.CHINESE,
    name: 'Chinese',
    examples: ['Dumplings', 'Sweet and sour pork', 'Chow mein'],
  },
  {
    id: ECuisine.INDIAN,
    name: 'Indian',
    examples: ['Biryani', 'Butter chicken', 'Dosa'],
  },
  {
    id: ECuisine.JAPANESE,
    name: 'Japanese',
    examples: ['Sushi', 'Ramen', 'Tempura'],
  },
  {
    id: ECuisine.AMERICAN,
    name: 'American',
    examples: ['Burgers', 'Fried chicken', 'BBQ ribs'],
  },
  {
    id: ECuisine.OTHER,
    name: 'Other',
    examples: ['Other'],
  },
];

export const DIETARY_CATEGORY = [
  {
    id: EDietaryCategory.VEGETARIAN,
    name: 'Vegetarian',
    examples: ['Paneer tikka', 'Veggie stir-fry'],
  },
  {
    id: EDietaryCategory.VEGAN,
    name: 'Vegan',
    examples: ['Lentil stew', 'Tofu scramble'],
  },
  {
    id: EDietaryCategory.GLUTEN_FREE,
    name: 'Gluten-Free',
    examples: ['Quinoa salad', 'Grilled meat'],
  },
  {
    id: EDietaryCategory.KETO,
    name: 'Keto',
    examples: ['Zucchini noodles', 'Chicken thighs'],
  },
  {
    id: EDietaryCategory.LOW_CARB,
    name: 'Low-carb',
    examples: ['Cauliflower rice', 'Egg muffins'],
  },
  {
    id: EDietaryCategory.OTHER,
    name: 'Other',
    examples: ['Other'],
  },
];

export const MEAL_TIME = [
  {
    id: EMealTime.BREAKFAST,
    name: 'Breakfast',
    examples: ['Pancakes', 'Omelets', 'Oatmeal'],
  },
  {
    id: EMealTime.BRUNCH,
    name: 'Brunch',
    examples: ['Eggs Benedict', 'Avocado toast'],
  },
  {
    id: EMealTime.LUNCH,
    name: 'Lunch',
    examples: ['Sandwiches', 'Soups', 'Salads'],
  },
  {
    id: EMealTime.DINNER,
    name: 'Dinner',
    examples: ['Steaks', 'Curries', 'Pastas'],
  },
  {
    id: EMealTime.SNACKS,
    name: 'Snacks',
    examples: ['Chips', 'Trail mix', 'Samosas'],
  },
  {
    id: EMealTime.LATE_NIGHT,
    name: 'Late Night',
    examples: ['Nachos', 'Instant noodles'],
  },
  {
    id: EMealTime.OTHER,
    name: 'Other',
    examples: ['Other'],
  },
];
