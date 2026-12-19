NULL ORDER / E-019 / EVENT TRACE
FORMAT: simplified event log
All timestamps are fictional. Offset is explicit.

event,stamp,offset,actor,action,ref
A,2026-04-12 08:14,+02:00,desk-n,received,D17-4C
B,2026-04-12 06:21,+00:00,relay,carbon-copy,D17-4C
C,2026-04-12 07:46,+00:00,relay,opened,M-11
D,2026-04-12 09:02,+03:00,index,amended,K-04
E,2026-04-12 08:39,+02:00,index,late-entry,D17-4C
F,2026-04-12 09:28,+03:00,relay,duplicate,D17-4C

ANALYST NOTE
A timestamp describes the clock reading at a desk. It does not by itself establish when the underlying event occurred.
