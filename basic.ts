/**
 * MakeCode BASIC
 * Adapted from Tiny BASIC Extended and the various Color BASICs
 */
namespace basic {
    const BASIC_VERSION: string = "0.0"
    const MSG_WEL: string = "Tiny BASIC Extended for MakeCode Arcade v. " + BASIC_VERSION
    const MSG_STOP: string = "STOP at line "
    const MSG_ERR0: string = "Error "
    const MSG_ERR1: string = "  at line "
    const PROMPT: string = ">"
    const TOKEN_MARKER: number = 1 << 15

    let currLabel: number = 0
    let currLine: string = ""
    let currLineIndex: number = -1
    let dirtySort: boolean = true // Line numbers need to be sorted.
    let err: number = -1
    let numericVars: NumberVariable[]
    let parsedLine: string = ""
    let parsedLineIndex: number = -1
    let programLabels: LineNumbers[]
    let programLines: string[]
    let sortedLabels: number[] // Indices of programLabels sorted by line number
    let state: BasicState = BasicState.None

    function coldInit(): void {
        TextConsole.enable(null, NumberFormat.UInt16LE,
            CursorStyle.Block, true)
        // Copy initializaiton data to RAM
        numericVars = []
        programLabels = []
        programLines = []
        dirtySort = true
    }

    function commandProcessor(): void {
        let cmd: number = parsedLine.charCodeAt(parsedLineIndex)
        let token: BasicToken = cmd - TOKEN_MARKER
        if (cmd < TOKEN_MARKER) {
            // No token; process as LET.
            token = BasicToken.Let
        } else {
            parsedLineIndex++
        }
        switch (token) {
            case BasicToken.New:
                coldInit()
                warmStart()
                break

            case BasicToken.List:
                list()
                warmStart()
                break

            case BasicToken.Run:
                // Start statement processor.
                break

            default:
                // Warm start for now; throw error after full implementation.
                warmStart()
                break
        }
    }

    function currLineSkipSpaces(): void {
        while (
            currLineIndex < currLine.length &&
            currLine[currLineIndex] == " "
        ) {
            currLineIndex++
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

    /**
     * Return number at current location in the parsed line.
     */
    function getNumber(): number {
        parsedLineSkipSpaces()
        if (parsedLineIndex >= parsedLine.length) {
            return NaN
        }
        let start: number = parsedLineIndex
        let end: number = start
        while (
            end < parsedLine.length &&
            parsedLine[end] >= "0" &&
            parsedLine[end] <= "9"
        ) {
            end++
        }
        parsedLineIndex = end
        return parseInt(parsedLine.substr(start, end - start))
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

    function list(): void {
        if (programLabels.length == 0) {
            return
        }
        if (dirtySort) {
            sortLabels()
        }
        // Get requested start line.
        let initLineNumber: number = 0
        if (parsedLineIndex < parsedLine.length) {
            initLineNumber = getNumber()
        }
        if (isNaN(initLineNumber)) {
            err = 13
            state = BasicState.Error
            return
        }
        let currSortedIndex: number = 0
        while (programLabels[sortedLabels[currSortedIndex]].label < initLineNumber) {
            currSortedIndex++
        }
        while (
            currSortedIndex < programLabels.length &&
            state == BasicState.ProcessImmediate
        ) {
            printProgramLine(sortedLabels[currSortedIndex])
            currSortedIndex++
        }
        warmStart()
    }

    function parsedLineSkipSpaces(): void {
        while (
            parsedLineIndex < parsedLine.length &&
            parsedLine[parsedLineIndex] == " "
        ) {
            parsedLineIndex++
        }
    }

    function printProgramLine(programLabelIndex: number) {
        let label: LineNumbers = programLabels[programLabelIndex]
        let line: string = programLines[label.index]
        let outString: string = label + " "
        for (let c of line) {
            if (c.charCodeAt(0) < TOKEN_MARKER) {
                outString += c
            } else {
                outString += KEYWORDS[c.charCodeAt(0) - TOKEN_MARKER]
            }
        }
        TextConsole.setCharsAtCursor(outString, null, true)
        TextConsole.moveCursorToNextLine()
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
    }

    function sortLabels(): void {
        sortedLabels = []
        for (
            let i: number = 0;
            i < programLabels.length;
            i++
        ) {
            sortedLabels.push(i)
        }
        sortedLabels.sort((index1: number, index2: number) => {
            return programLabels[index1].label -
                programLabels[index2].label
        })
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
        currLineSkipSpaces()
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
        parsedLineIndex = 0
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