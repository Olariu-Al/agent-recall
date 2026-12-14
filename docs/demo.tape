# Records docs/demo.mp4 + docs/demo.gif from one live run: vhs docs/demo.tape
Output docs/demo.mp4
Output docs/demo.gif
Set Shell bash
Set FontSize 14
Set Width 1280
Set Height 720
Set Padding 20
Set TypingSpeed 25ms
Set Theme "Catppuccin Mocha"

Hide
Type "export PS1='> ' && cd /home/ola/claude-projects/1claw-contest/Alex/current/agent-recall && set -a && . ./.env && set +a" Enter
Type `recall() { node src/recall.ts "$@"; }` Enter
Type "clear" Enter
Show

Type "# agent-recall: an AI agent's notes survive across runs, stored in 1Claw agent memory" Enter
Type "# run 1: agent A writes two notes" Enter
Sleep 1s
Type "recall set next 'migrate billing to v2 after the 14th'" Enter
Wait@20s
Type "recall set decision 'chose Postgres over DynamoDB: simpler ops'" Enter
Wait@20s
Sleep 2s
Type "# run 2: a brand-new process, no local files: it recalls them from 1Claw" Enter
Type "recall list" Enter
Wait@20s
Sleep 3s
Type "# agent B has its own 1Claw key. Can it read agent A's memory?" Enter
Type "ONECLAW_AGENT_API_KEY=$ONECLAW_OTHER_AGENT_API_KEY recall list --agent $ONECLAW_AGENT_ID" Enter
Wait@20s
Sleep 5s
