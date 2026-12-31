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

enum BasicToken {
    Repeat, // 0
    Let, // 1
    If, // 2
    Then, // 3
    Goto, // 4
    Gosub, // 5
    Return, // 6
    Print, // 7
    PrintQ, // 8
    Input, // 9
    Run, // 10
    Rem, // 11
    Dim, // 12
    Read, // 13
    ClearScreen, // 14
    List, // 15
    Stop, // 16
    New, // 17
    Load, // 18
    Random, // 19
    Poke, // 20
    Peek, // 21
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
        "?", // 8
        "INPUT", // 9
        "RUN", // 10
        "REM", // 11
        "DIM", // 12
        "READ", // 13
        "CLR", // 14
        "LIST", // 15
        "STOP", // 16
        "NEW", // 17
        "LOAD", // 18
        "RND", // 19
        "POKE", // 20
        "PEEK", // 21
    ]

    export interface NumberVariable {
        id: string
        value: number
    }

    export interface LineNumbers {
        label: number
        index: number
    }
}