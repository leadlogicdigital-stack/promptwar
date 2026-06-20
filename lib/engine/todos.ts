/**
 * Turns the meal plan into an ordered cooking to-do list: shop first, then prep
 * and cook each meal in the order it's eaten.
 */
import type { Meals, TodoItem } from "../types";

export function buildTodos(meals: Meals): TodoItem[] {
  const ordered: { meal: Meals[keyof Meals]; when: string }[] = [
    { meal: meals.breakfast, when: "breakfast" },
    { meal: meals.lunch, when: "lunch" },
    { meal: meals.dinner, when: "dinner" },
  ];

  const todos: TodoItem[] = [
    { label: "Shop for today's ingredients", phase: "shop" },
  ];

  for (const { meal, when } of ordered) {
    todos.push({
      label: `Prep ${meal.name} for ${when} (~${meal.prepMinutes} min)`,
      phase: "prep",
    });
    todos.push({ label: `Cook & serve ${meal.name}`, phase: "cook" });
  }

  return todos;
}
