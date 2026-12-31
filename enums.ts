enum BasicState {
    None,
    Init,    // BASIC environment is initializing
    Getline, // Waiting for user to enter a command
    ProcessInput, // Process input
    Command, // Command / Editor mode
    Execute, // RUN mode
    ProcessImmediate, // Process current line
    InsertLine, // Insert current line into program
    Error, // Parse or runtime error
}

namespace basic {
    export const KEYWORDS: string[] = [
        "RPT", // 0
        "LET", // 1
        "IF", // 2
        "THEN", // 3
        "GOTO", // 4
        "GOSUB", // 5
        "RETURN", // 6
        "PRINT", // 7
        "INPUT", // 8
        "RUN", // 9
        "REM", // 10
        "DIM", // 11
        "READ", // 12
        "CLR", // 13
        "LIST", // 14
        "STOP", // 15
        "NEW", // 16
        "LOAD", // 17
        "RND", // 18
        "POKE", // 19
        "PEEK", // 20
    ]
}