# 夜市小摊日记 · GitHub Pages

Source: IvanYangYangXi/kao_chang_diary@b2899888f04b55de0c084cc000db3f78127ea019

This static release uses a lightweight browser host for the Shanque template protocol. It does not require a running editor or a CloudBase deployment.
- template.html joins the styles, markup and scripts in view.json order. The entry point is index.html, which resolves the original asset paths from art.json before launching the sandbox.
- layout.json contains the UI documents and Pricing, Cooking, Traffic and Rewards component values. host.js supplies init, simulation steps and browser-local saves.
- account.js mounts the parent workshop account UI on the level screen. Game saves are origin-local and independent of account sign-in.
- cover.svg arranges the original game artwork for the workshop card.
