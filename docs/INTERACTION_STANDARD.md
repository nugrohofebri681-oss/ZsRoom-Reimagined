# Interaction coordinates

Future scene records use scene-local pixels from top left, a ground approach point, facing direction, pose ID, optional seated pivot and registered foreground mask. Keep actor scale constant when changing poses. No interaction poses or world anchors are released in P0-A.

The bedroom now implements these fields in interactions.json. An approach belongs to the connected foot-navigation surface; a seat or pillow anchor may lie over furniture. Simple world interactions use the designated standing direction. The scene manifest lists available activity backgrounds and desk actions. State transitions and input handling belong to the gameplay implementation.
