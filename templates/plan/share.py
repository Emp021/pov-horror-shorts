#!/usr/bin/env python3
"""The share moment: one place in every part that somebody sends to ONE person. Settled with the script, before the voices.
   python plan/share.py STORY                 checks story/STORY.share.json against story/STORY.md; every NO is repaired first
{"door-1": {"to": "the friend who always opens the door", "message": "you would let him in", "kind": "you", "words": "There's a leak in your bathroom."}, ...}
to       one person with a trait, never "friends" or "everyone"
message  what the viewer types when he sends it, 10 words at most. If it fits every video on earth, there is no share moment yet
kind     you = exactly what that friend would do; twist = "wait for the end, he was right"; rule = a rule to scare somebody with tonight; us = two people, two answers (A and B)
words    the line it hangs on, as it stands in the script; it belongs in the last third, and nothing after it explains it
Never ask for it in the video ("share", "tag a friend"). Seen on real Shorts (few videos, a hint only): one written to be sent on, with
a tag-a-friend comment, was hardly shared; one that ended on a strong feeling was shared far more per view. Not the same kind for every part."""
import json, os, re, sys
KINDS = ("you", "twist", "rule", "us"); NOBODY = set("a an the your my friend friends everyone everybody anyone anybody someone somebody people person viewer viewers family who all".split())
EMPTY = set("this is so very cool scary creepy funny good nice great video watch lol look at a the omg must see wow".split()); norm = lambda s: re.findall(r"[a-z0-9']+", s.lower().replace("’", "'"))
def check(story):
    p, md = f"story/{story}.share.json", f"story/{story}.md"
    if not os.path.isfile(p): sys.exit(f"no {p}: see the top of plan/share.py")
    j = json.load(open(p, encoding="utf8")); text = " ".join(norm(open(md, encoding="utf8").read())); bad = 0; kinds = [v.get("kind") for v in j.values()]
    for ep, v in j.items():
        m, no = norm(v.get("message", "")), []
        if not set(norm(v.get("to", ""))) - NOBODY: no.append("to: nobody. One person with a trait")
        if not m or len(m) > 10: no.append(f"message: {len(m)} words, 1-10 wanted")
        elif set(m) <= EMPTY: no.append("message: fits every video on earth")
        if v.get("kind") not in KINDS: no.append("kind: " + "|".join(KINDS))
        if not v.get("words") or " ".join(norm(v["words"])) not in text: no.append(f'words: "{v.get("words", "")}" are not in {md}')
        print(f'{ep}: to {v.get("to")}: "{v.get("message")}" [{v.get("kind")}]' + "".join(f"\n   NO: {x}" for x in no)); bad += len(no)
    if len(kinds) > 2 and len(set(kinds)) == 1: print("NO: every part is of the same kind"); bad += 1
    print("ok" if not bad else f"{bad} to repair"); return bad
if __name__ == "__main__":
    if len(sys.argv) < 2: print(__doc__); sys.exit(0)
    sys.exit(1 if check(sys.argv[1]) else 0)
