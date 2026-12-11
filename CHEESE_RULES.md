# Steal Cheese (Cheese Thief)

Implemented from the publisher-authored English rulebook:
https://ludopedia-anexos.nyc3.digitaloceanspaces.com/cheese_thief_rules_217050.pdf
Publisher: https://www.jollythinkers.com/en/products/cheese-thief

The mode supports 4–8 players, one thief, sleepyheads and the optional Fall Mouse
for 6–8 players. The night runs through hours 1–6. The thief automatically takes
the cheese on their first waking hour. A lone sleepyhead may inspect one die;
other waking players see who is awake, whether cheese remains, and any theft.

Four players receive two dice each: sleepyheads choose one waking time, while
the thief wakes at both distinct times. This variant has no die peeks.
In all player counts, at the first hour when the thief wakes with other mice,
one co-awake mouse is chosen uniformly at random as the sole follower. If none
wake together, there is no follower. The thief and follower know each other.
If the optional Fall Mouse is recruited, they become a follower instead.

All players vote once for another player. Every tied highest-vote player is
revealed. If those include the thief, the remaining sleepyhead team wins;
otherwise the thief and followers win. A highest-vote Fall Mouse wins alone,
including ties when not recruited. Winners receive one hub point each.

Online adaptations: thirteen-second night hours and team introductions,
configurable discussion, and a two-minute secret vote. The host may begin voting
 early or abort without points. Unsubmitted votes are ignored at the deadline;
zero votes award no points. Recruitment is automatic.

Test bots receive their own role, dice, observations and permitted team knowledge.
They can prepare, inspect dice, recruit and vote; discussion remains human-led.
This mode uses the hub's existing shared-room/client-authoritative privacy model,
not a protected server-based hidden-information implementation.

Run all automated checks with:
`node --test tests/cryptid.test.js tests/hub-regressions.test.js tests/cheese.test.js`
