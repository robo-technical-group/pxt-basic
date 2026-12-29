namespace basic {
    const MSG_WEL: string = "Tiny BASIC Extended for MakeCode Arcade"
    const MSG_STOP: string = "STOP at line "
    const MSG_ERR0: string = "Error "
    const MSG_ERR1: string = "  at line "
    
    let state: BasicState = BasicState.None

    function cold_init(): void {
        state = BasicState.Init
    }

    export function init(): void {
        state = BasicState.Init
        // Print welcome message
        cold_init()
        // Newline
    }

    function warm_init(): void {

    }

    export function warm_start(): void {
        warm_init()
        // Newline
        // Getline
        // Translate keywords
        // Newline
        // Test: Command or statement?
        // If a command, go execute it
        // If a statement, insert it
    }

    /* Game loop functions */
    TextConsole.enable(null, NumberFormat.UInt16LE,
        CursorStyle.Block)
}