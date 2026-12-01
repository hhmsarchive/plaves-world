VIDEOS / GIFS FOR THE STAGE POPUPS (How a virtual group works page)
=====================================================================
There are two ways to add a video to a popup.

1) A YouTube video (best for long videos)
   In how-it-works.html, find the numbered button and fill in:
     data-youtube="https://youtu.be/XXXXXXXXXXX"   (link or video ID)
     data-start="1:23"   data-end="1:38"           (seconds or minutes:seconds)
     data-credit="영상 출처: ..."                  (optional)

2) A video or GIF file (best for short clips, for example saved from a post)
   Put the file in this folder and use exactly these names:
     how-performer   (button 1)
     how-mocap       (button 2)
     how-unreal      (button 3)
     how-slate       (button 4)
     how-led         (button 5)
   The file type can be .mp4, .webm, .gif, .jpg, .png, or .webp.
   Example: how-mocap.mp4
   If the button also has a data-youtube link, the YouTube video is used first.

Tips: keep files small (short .mp4 clips of a few seconds). GitHub and Render are case-sensitive,
so write the names exactly the same. If a popup has no video, it only shows the text.
