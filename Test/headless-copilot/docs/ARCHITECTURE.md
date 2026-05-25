# System Architecture

```mermaid
graph TD
    subgraph Laptop[Private Laptop]
        Agent[Node.js Headless Agent]
        Audio[System Audio Source]
        Audio -->|Capture| Agent
    end

    subgraph Cloud[Render Cloud]
        Backend[Node.js Backend]
        Session[Session Manager]
        LLM[Mock LLM Service]
        Backend --> Session
        Session --> LLM
    end

    subgraph Mobile[Phone Dashboard]
        Dash[Next.js Web App]
        User[User Control]
        User -->|Start/Stop| Dash
    end

    %% Connections
    Agent -->|WS: Stream Audio| Backend
    Backend -->|WS: Start/Stop CMD| Agent
    Dash -->|WS: Control CMD| Backend
    Backend -->|WS: Suggestion| Dash
```
