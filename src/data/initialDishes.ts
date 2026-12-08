import { Dish } from "../types";
import { BANGLADESHI_DISHES } from "./dishes/bangladeshiDishes";
import { SOUTH_ASIAN_DISHES } from "./dishes/southAsianDishes";
import { LEVANT_DISHES } from "./dishes/levantDishes";
import { EAST_AND_SOUTHEAST_ASIAN_DISHES } from "./dishes/eastAndSoutheastAsianDishes";
import { GLOBAL_WORLD_DISHES } from "./dishes/globalDishes";

export const INITIAL_DISHES: Dish[] = [
  ...BANGLADESHI_DISHES,
  ...SOUTH_ASIAN_DISHES,
  ...LEVANT_DISHES,
  ...EAST_AND_SOUTHEAST_ASIAN_DISHES,
  ...GLOBAL_WORLD_DISHES,
];
