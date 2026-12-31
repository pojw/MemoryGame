# Devil Fruit Memory

A One Piece memory game built with React. Pick every devil fruit once, and don't pick the same one twice. The cards flip over and change after each pick, and there are three rounds to clear.

There are four modes: Easy, Normal, Hard and Impossible. Harder modes put more cards on the table and give you more fruits to remember.

## The story

This was a project from [The Odin Project](https://www.theodinproject.com/), and the goal was to work with a real API instead of made-up data. I like One Piece, so I found the [One Piece API](https://api.api-onepiece.com/v2/fruits/en), picked the devil fruits, and built a memory game around them.

A real API doesn't always give you what you expect. It can be slow, it can fail, and the data can have holes in it. Most of the fruits in this one don't even have a picture. The game had to keep working anyway, and that turned into the real point of the project.

## What I gained

- Fetching data from a real API and using it in React
- Handling errors, so a failed request shows a message and a "Try again" button instead of a blank page
- Dealing with missing data, like fruits with no picture
- Using state to keep track of the picks, the score and the rounds

## Run it

```bash
npm install
npm run dev
```

## Note

I later went back and had Claude help with the UI design, along with some bug fixes, the rounds and the loading animation.
