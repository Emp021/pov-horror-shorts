import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95); // 80 (the default) already flattens dark gradients before anything else touches them
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("angle");
