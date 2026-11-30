import type { Election } from "./ballots"

const pitchers: Readonly<Record<string, string>> = {
    Porcello: "Rick Porcello",
    Verlander: "Justin Verlander",
    Kluber: "Corey Kluber",
    Britton: "Zach Britton",
    Sale: "Chris Sale",
    Happ: "J.A. Happ",
    Sanchez: "Aaron Sanchez",
    Tanaka: "Masahiro Tanaka",
    Miller: "Andrew Miller",
    Fulmer: "Michael Fulmer",
    Quintana: "Jose Quintana"
}

// Each line holds one writer and their five choices in the published order.
const ballots = [
    "Roch Kubatko|Britton,Porcello,Kluber,Verlander,Sale",
    "Rich Dubroff|Britton,Porcello,Verlander,Kluber,Sale",
    "Christopher Smith|Porcello,Verlander,Kluber,Britton,Happ",
    "Ian Browne|Verlander,Porcello,Sale,Kluber,Britton",
    "Dan Hayes|Verlander,Porcello,Sale,Kluber,Britton",
    "Scot Gregor|Kluber,Porcello,Happ,Britton,Verlander",
    "Zack Meisel|Verlander,Porcello,Kluber,Sale,Tanaka",
    "Jordan Bastian|Verlander,Sale,Porcello,Kluber,Quintana",
    "Chris McCosky|Verlander,Porcello,Kluber,Sale,Britton",
    "Anthony Fenech|Verlander,Porcello,Sale,Kluber,Britton",
    "Jake Kaplan|Verlander,Kluber,Porcello,Sale,Tanaka",
    "MoiseKapenda Bower|Verlander,Porcello,Kluber,Sale,Britton",
    "Sam Mellinger|Verlander,Porcello,Kluber,Sale,Britton",
    "Jeffrey Flanagan|Kluber,Porcello,Verlander,Sale,Fulmer",
    "Tim Brown|Porcello,Kluber,Sale,Verlander,Britton",
    "Mark Whicker|Britton,Porcello,Verlander,Kluber,Sanchez",
    "Mike Berardino|Verlander,Britton,Miller,Kluber,Porcello",
    "La Velle Neal III|Kluber,Porcello,Verlander,Happ,Sale",
    "Pete Caldera|Porcello,Kluber,Happ,Britton,Verlander",
    "Wallace Matthews|Porcello,Britton,Kluber,Verlander,Sale",
    "John Shea|Verlander,Porcello,Kluber,Britton,Tanaka",
    "Joe Stiglich|Britton,Porcello,Verlander,Kluber,Sale",
    "Ryan Divish|Porcello,Verlander,Kluber,Sale,Britton",
    "John McGrath|Britton,Porcello,Kluber,Happ,Verlander",
    "Fred Goodall|Porcello,Kluber,Happ,Britton,Sanchez",
    "Bill Chastain|Porcello,Britton,Kluber,Sale,Tanaka",
    "Gerry Fraley|Porcello,Kluber,Britton,Verlander,Sanchez",
    "Jeff Wilson|Verlander,Porcello,Kluber,Sale,Britton",
    "Shi Davidi|Verlander,Kluber,Britton,Porcello,Sale",
    "Brendan Kennedy|Verlander,Porcello,Sanchez,Tanaka,Kluber"
] as const

export const cyYoung2016Writers = ballots.map((ballot) => ballot.split("|")[0] as string)

/** Omitted pitchers remain unranked. */
export const CY_YOUNG_2016: Election = {
    candidates: Object.values(pitchers),
    groups: ballots.map((ballot) => ({
        ranking: (ballot.split("|")[1] as string)
            .split(",")
            .map((name) => pitchers[name] as string),
        count: 1
    }))
}

/** Published by the Baseball Writers’ Association of America. */
export const CY_YOUNG_2016_OFFICIAL = {
    winner: pitchers.Porcello as string,
    points: [7, 4, 3, 2, 1]
} as const
