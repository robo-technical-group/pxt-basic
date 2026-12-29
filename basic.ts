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
    
    let currLine: string = ""
    let state: BasicState = BasicState.None
    let ram: Buffer = Buffer.create(RAM_SIZE)

    function cold_init(): void {
        TextConsole.enable(null, NumberFormat.UInt16LE,
            CursorStyle.Block, true)
        // Copy initializaiton data to RAM
        ram.fill(0)
    }

    function getline(): void {
        TextConsole.setCharsAtCursor(PROMPT)
        currLine = ""
        state = BasicState.Getline
    }

    export function init(): void {
        state = BasicState.Init
        cold_init()
        TextConsole.setNonPrintableCharacters("`")
        TextConsole.setCharsAtCursor(MSG_WEL, null, true)
        TextConsole.moveCursorToNextLine()
        warm_start()
    }

    function processInput(): void {
        game.showLongText("Process input: /" + currLine + "/",
            DialogLayout.Full)
        // Translate keywords
        // Newline (not necessary)
        // Test: Command or statement?
        // If a command, execute it
        // If a statement, insert it
        warm_start()
    }

    function warm_init(): void {
        // Nothing for now.
    }

    export function warm_start(): void {
        state = BasicState.Init
        warm_init()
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

                case browserEvents.Key.BackTick:
                    warm_start()
                    break
            }
        }
    })

    game.onUpdate(() => {
        switch (state) {
            case BasicState.ProcessInput:
                processInput()
                break
        }
    })
}