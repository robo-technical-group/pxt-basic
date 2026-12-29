enum BasicState {
    None,
    Init,    // BASIC environment is initializing
    Getline, // Waiting for user to enter a command
    ProcessInput, // Process input
    Command, // Command / Editor mode
    Execute, // RUN mode
}