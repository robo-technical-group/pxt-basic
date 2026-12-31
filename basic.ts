/**
 * MakeCode BASIC
 * Adapted from Tiny BASIC Extended and the various Color BASICs
 * Uses 16-bit integers (for now)
 */
namespace basic {
    const BASIC_VERSION: string = "0.0"
    const MSG_WEL: string = "Tiny BASIC Extended for MakeCode Arcade v. " + BASIC_VERSION
    const MSG_STOP: string = "STOP at line "
    const MSG_ERR0: string = "Error "
    const MSG_ERR1: string = "  at line "
    const NUM_SIZE: NumberFormat = NumberFormat.Int16LE
    const NUM_VARS: number = 26
    const PROMPT: string = ">"
    const RAM_SIZE: number = NUM_VARS * Buffer.sizeOfNumberFormat(NUM_SIZE) // RAM size in bytes
    const TOKEN_MARKER: number = 1 << 15

    let currLabel: number = 0
    let currLine: string = ""
    let currLineIndex: number = -1
    let err: number = -1
    let parsedLine: string = ""
    let state: BasicState = BasicState.None
    let ram: Buffer = Buffer.create(RAM_SIZE)

    function coldInit(): void {
        TextConsole.enable(null, NumberFormat.UInt16LE,
            CursorStyle.Block, true)
        // Copy initializaiton data to RAM
        ram.fill(0)
    }

    function commandProcessor(): void {
        let cmd: number = parsedLine.charCodeAt(0)
        if (cmd < TOKEN_MARKER) {
            // No token; process as LET.
        } else {
            // Run command represented by token.
        }
    }

    function getline(): void {
        TextConsole.setCharsAtCursor(PROMPT)
        currLine = ""
        state = BasicState.Getline
    }

    function getKeyword(start: number): number {
        // Should be skipping spaces already, but test anyway.
        if (currLine[start] == " ") {
            return -1
        }
        let toReturn: number = -1
        let exactMatch: boolean = false
        let candidateFound: boolean = false
        let keywordEndIndex: number = start
        do {
            exactMatch = false
            candidateFound = false
            let currKeyword = currLine.substr(
                start, keywordEndIndex - start + 1
            ).toUpperCase()
            for (
                let i: number = 0;
                i < KEYWORDS.length;
                i++
            ) {
                if (currKeyword == KEYWORDS[i]) {
                    exactMatch = true
                    toReturn = i
                    break
                } else if (KEYWORDS[i].substr(0, currKeyword.length) == currKeyword) {
                    candidateFound = true
                }
            }
            keywordEndIndex++
        } while (!exactMatch && candidateFound)
        return toReturn
    }

    export function init(): void {
        state = BasicState.Init
        coldInit()
        TextConsole.setNonPrintableCharacters("`")
        TextConsole.setCharsAtCursor(MSG_WEL, null, true)
        TextConsole.moveCursorToNextLine()
        warmStart()
    }

    function insertLine(): void {

    }

    function processInput(): void {
        /* game.showLongText("Process input: /" + currLine + "/",
            DialogLayout.Full) */
        tokenize()
        let msg: string = `Input: /${currLine}/\n` + 
            `Label: ${currLabel}\n \nText: `
        for (let c of currLine) {
            msg += c.charCodeAt(0) + " "
        }
        msg += "\n \nTokens: "
        for (let c of parsedLine) {
            let cc: number = c.charCodeAt(0)
            if (cc >= TOKEN_MARKER) {
                msg += "T" + (cc - TOKEN_MARKER) + " "
            } else {
                msg += c.charCodeAt(0) + " "
            }
        }
        game.showLongText(msg, DialogLayout.Full)
        if (currLabel == -1) {
            state = BasicState.ProcessImmediate
        } else {
            state = BasicState.InsertLine
        }
        warmStart()
    }

    function tokenize(): void {
        currLabel = -1
        parsedLine = ""
        currLineIndex = 0
        currLine = currLine.trim()
        // Test for line number at start of line.
        let firstChar: string = currLine[0]
        if (firstChar >= "0" && firstChar <= "9") {
            let labelLastIndex: number = 1
            while (
                currLine[labelLastIndex] >= "0" &&
                currLine[labelLastIndex] <= "9"
            ) {
                labelLastIndex++
            }
            currLabel = parseInt(currLine.substr(0, labelLastIndex))
            currLineIndex = labelLastIndex
        }
        // Skip past spaces after line number.
        while (currLine[currLineIndex] == " ") {
            currLineIndex++
        }
        while (currLineIndex < currLine.length) {
            if (currLine[currLineIndex] == " ") {
                // Copy spaces.
                parsedLine += " "
                currLineIndex++
            } else if (currLine[currLineIndex] == '"') {
                // Copy string literal as-is.
                let endString: number = currLine.indexOf('"', currLineIndex + 1)
                if (endString == -1) {
                    err = 5
                    currLineIndex = currLine.length
                } else {
                    parsedLine += currLine.substr(currLineIndex, endString - currLineIndex + 1)
                    currLineIndex = endString + 1
                }
            } else {
                let keywordSearch: number = getKeyword(currLineIndex)
                if (keywordSearch > -1) {
                    let token: string = String.fromCharCode(
                        TOKEN_MARKER | keywordSearch
                    )
                    parsedLine += token
                    currLineIndex += KEYWORDS[keywordSearch].length
                } else {
                    // Copy current character as-is.
                    parsedLine += currLine[currLineIndex]
                    currLineIndex++
                }
            }
        }
        if (err > -1) {
            state = BasicState.Error
        }
    }

    function warmInit(): void {
        // Nothing for now.
    }

    export function warmStart(): void {
        state = BasicState.Init
        // warmInit() // Empty; skip unnecessary function call.
        TextConsole.moveCursorToNextLine()
        getline()
        // On CR, processInput() runs.
    }

    /* Game loop functions */
    KeyboardInput.onCharTyped((chars: string) => {
        if (state == BasicState.Getline) {
            currLine += chars
        }
    })

    KeyboardInput.onKeyPressed((key: browserEvents.Key) => {
        if (state == BasicState.Getline) {
            switch (key) {
                case browserEvents.Key.Backspace:
                    if (currLine.length > 0) {
                        currLine = currLine.substr(0, currLine.length - 1)
                    }
                    break

                case browserEvents.Key.Enter:
                    state = BasicState.ProcessInput
                    break

                // Using backtick until Browser Events supports the ESC key.
                case browserEvents.Key.BackTick:
                    warmStart()
                    break
            }
        }
    })

    game.onUpdate(() => {
        switch (state) {
            case BasicState.InsertLine:
                insertLine()
                break

            case BasicState.ProcessImmediate:
                commandProcessor()
                break

            case BasicState.ProcessInput:
                processInput()
                break
        }
    })
}