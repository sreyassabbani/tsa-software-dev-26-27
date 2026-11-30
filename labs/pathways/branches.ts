import type { Branch } from "./pathway"

/** Branches for built labs, by pathway id. */
export const branches: Readonly<Record<string, readonly Branch[]>> = {
    // Enable these entries when #23 adds their doors to built.ts.
    /*
    "secret-messages": [
        {
            place: "Baseball signs",
            problem: "Call the same pitch twice without giving it away to the runner on second.",
            sameMethod:
                "The pitcher looks up each whole sign in a shared key. Different signs can call the same pitch.",
            source: {
                label: "MLB, How pitchers combat sign-stealing",
                url: "https://www.mlb.com/amp/news/how-pitchers-combat-sign-stealing.html",
                checked: "read"
            }
        },
        {
            place: "Radio operators",
            problem: "Two operators need different ways to say the same letter over the radio.",
            sameMethod:
                "Look up each spoken signal in a shared key. Several spoken signals can stand for the same letter.",
            source: {
                label: "U.S. Marine Corps code excerpt at the National Archives",
                url: "https://www.archives.gov/publications/prologue/2001/winter/navajo-code-talkers.html",
                checked: "read"
            }
        }
    ],
    telegram: [
        {
            place: "Geocaching",
            problem:
                "Leave a hint that people can skip without seeing the hiding place by accident.",
            sameMethod:
                "A fixed shift of 13 replaces each letter independently, then the same shift reveals it.",
            source: {
                label: "Geocaching Help Center, Hints are hidden or encrypted",
                url: "https://www.geocaching.com/help/index.php?id=19&pg=kb.printer.friendly",
                checked: "read"
            }
        },
        {
            place: "Treasure stories",
            problem: "Write directions a reader can work out from a string of strange marks.",
            sameMethod:
                "A fixed letter-to-symbol table makes a solvable puzzle, as in Poe’s fictional treasure directions.",
            source: {
                label: "Edgar Allan Poe, The Gold-Bug",
                url: "https://eapoe.org/works/tales/goldbgc.htm",
                checked: "read"
            }
        }
    ],
    "torn-qr": [
        {
            place: "Card tricks",
            problem: "A friend turns over one card while you look away. Which card moved?",
            sameMethod:
                "On a square of four cards, each flip changes one row check and one column check.",
            source: {
                label: "CS Unplugged, Card Flip Magic",
                url: "https://classic.csunplugged.org/documents/activities/error-detection/unplugged-04-error_detection.pdf",
                checked: "read"
            }
        },
        {
            place: "Weather sensors",
            problem:
                "A sensor radios a reading across a field. Can the receiver fix one wrong bit?",
            sameMethod:
                "LoRa’s 4/7 option uses the four-data-bit, three-check-bit Hamming code before radio formatting.",
            source: {
                label: "Tapparel et al., An Open-Source LoRa Physical Layer Prototype, § III.B.2",
                url: "https://arxiv.org/pdf/2002.08208",
                checked: "read"
            }
        }
    ],
    "fair-elections": [
        {
            place: "Baseball awards",
            problem: "Sportswriters rank the pitchers they’d give the award to. Who wins?",
            sameMethod:
                "Each writer’s list is a ranked ballot, so the learner’s saved counting rule runs as written.",
            source: {
                label: "BBWAA, 2016 American League Cy Young ballots",
                url: "https://bbwaa.com/16-al-cy/",
                checked: "read"
            }
        },
        {
            place: "Figure skating",
            problem:
                "Judges put skating pairs in order after a short program. Who should place first?",
            sameMethod:
                "Sort each judge’s column by that judge’s placements to get one ranked ballot.",
            source: {
                label: "ISU, Salt Lake 2002 pairs short-program placements",
                url: "https://web.archive.org/web/20200907063105/http://www.icecalc.com/events/owg2002/results/SEG005.HTM",
                checked: "read"
            }
        }
    ],
    "shorter-messages": [
        {
            place: "Digital books",
            problem: "Can you use fewer bits for a piece of the book you download to your phone?",
            sameMethod:
                "Apply the saved table to selected literal bytes at the same symbol-coding step used in DEFLATE.",
            source: {
                label: "RFC 1951, DEFLATE compressed data format, § 2",
                url: "https://www.rfc-editor.org/rfc/rfc1951.html#section-2",
                checked: "read"
            }
        },
        {
            place: "Digital photos",
            problem: "Make the numbers that describe part of a photo take up fewer bits.",
            sameMethod:
                "Apply the same table lookup and concatenation to an eight-symbol sample from JPEG’s coding stage.",
            source: {
                label: "ITU-T T.81, Digital compression and coding of still images, Annex C",
                url: "https://www.w3.org/Graphics/JPEG/itu-t81.pdf",
                checked: "read"
            }
        }
    ],
    "secrets-in-public": [
        {
            place: "Computer labs",
            problem:
                "Your laptop and a lab computer need a shared secret before you sign in from home.",
            sameMethod:
                "Finite-field SSH key exchange computes the same shared value from the two public powers.",
            source: {
                label: "RFC 4253, SSH transport, § 8",
                url: "https://www.rfc-editor.org/rfc/rfc4253#section-8",
                checked: "read"
            }
        },
        {
            place: "Passport control",
            problem:
                "A passport chip and its reader need a shared secret without sending it openly.",
            sameMethod:
                "In the finite-field option, the chip and reader compute the same shared power even though the chip’s key is long-lived.",
            source: {
                label: "ICAO Doc 9303, Part 11, §§ 6.2 and 9.4.3",
                url: "https://www.icao.int/publications/documents/9303_p11_cons_en.pdf",
                checked: "read"
            }
        }
    ],
    "ranking-web": [
        {
            place: "College basketball",
            problem: "Rank teams using game results, even when some teams never played each other.",
            sameMethod:
                "Each loss points to its winner. A team splits its score evenly across those games, just as a page does across links.",
            source: {
                label: "BYU ACME, The PageRank Algorithm, NCAA basketball exercise",
                url: "https://labs.acme.byu.edu/Volume1/PageRank/PageRank.html",
                checked: "read"
            }
        },
        {
            place: "Science papers",
            problem:
                "Which papers should you read first if all you have are their reference lists?",
            sameMethod:
                "Every reference points from one paper to another, so the learner’s graph rule can follow the references directly.",
            source: {
                label: "Chen et al., Finding scientific gems with Google’s PageRank algorithm",
                url: "https://homes.luddy.indiana.edu/jbollen/I501F13/readings/chen_finding_scientific_gems_JOI1_1_2007.pdf",
                checked: "read"
            }
        }
    ],
    "school-match": [
        {
            place: "Hospital training",
            problem: "New doctors and hospitals rank each other. Who gets each open training spot?",
            sameMethod:
                "With one opening per program and independent applicants, both sides supply ranked lists and provisional matches work the same way.",
            source: {
                label: "National Resident Matching Program, How It Works",
                url: "https://www.nrmp.org/intro-to-the-match/how-matching-algorithm-works/",
                checked: "read"
            }
        },
        {
            place: "Matchmaking",
            problem: "Can you pair everyone so no two people would rather be with each other?",
            sameMethod:
                "Each person takes one spot on their side of the same two-sided market. Proposals and tentative holds carry over directly.",
            source: {
                label: "Gale and Shapley, College Admissions and the Stability of Marriage, § 2",
                url: "https://www-users.cse.umn.edu/~reiner/Classes/GaleShapleyOriginalArticle.pdf",
                checked: "read"
            }
        }
    ]
    */
}
