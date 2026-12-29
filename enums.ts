enum BasicState {
    None,
    Init,    // BASIC environment is initializing
    Getline, // Waiting for user to enter a command
    Command, // Command / Editor mode
    Execute, // RUN mode
}