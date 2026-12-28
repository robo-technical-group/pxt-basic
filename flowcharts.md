# Tiny BASIC Flow Chart

```mermaid
flowchart TD
  subgraph Setup
  start([Entry]) --> welcome[[Print welcome message]]
  welcome --> cold[[Cold start]]
  end

  subgraph main1[Editor / Command Mode]
  cold --> alpha(("α"))
  alpha --> warm[[Warm start]]
  warm --> input[[Get user input]]
  input --> lineno{Line number = 0?}
  lineno --> |Yes| command[[Command processor]]
  lineno --> |No| insert[[Line insertion processor]]
  insert --> alpha
  command --> keyword[[Keyword processor]]
  keyword --> iscommand{Command?}
  iscommand --> |Yes Not Run| alpha
  iscommand --> |No| done[[Done processor]]
  done --> alpha
  end

  subgraph main2[Execution Mode]
  iscommand --> |Yes Run| beta(("β"))
  beta --> statement[[Statement processor]]
  statement --> runkeyword[[Keyword processor]]
  runkeyword --> stop{Keyword == STOP?}
  stop --> |Yes| alpha
  stop --> |No| rundone[[Done processor]]
  rundone --> esc{ESC pressed?}
  esc --> |Yes| alpha
  esc --> |No| beta
  end
```
