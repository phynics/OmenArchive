# Moving From Format 7 to Format 8

This note is for a person or a tool that reads archive format 7 and must read format 8. The reference
pages describe the current format; this page says what a format 7 reader must change. The format 7
schemas stay in [format-7-schemas](format-7-schemas/) for one release, so you can compare the two.

## What Format 8 Is

Format 8 adds optional keys. It removes and renames nothing, so a format 7 record is a format 8 record
as it stands. A reader accepts exactly the version it was written for: a format 7 reader refuses a
format 8 archive, and a format 8 reader refuses a format 7 archive.
