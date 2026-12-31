//randomizer
import shuffleArray from "./ArrayShuffel"

// Pick the cards to show next. At least one is always a fruit that has not been
// picked yet, so there is always a right answer on the table.
export default function randomizer(fruits, picked, amount) {
    const fresh = shuffleArray(fruits.filter((fruit) => !picked.includes(fruit.id)))
    if (fresh.length === 0) return []

    const others = shuffleArray(fruits.filter((fruit) => fruit !== fresh[0]))
    return shuffleArray([fresh[0], ...others.slice(0, amount - 1)])
}
