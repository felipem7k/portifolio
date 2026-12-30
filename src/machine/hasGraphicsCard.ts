export const hasGraphicsCard = (): boolean => {
    const probe = document.createElement("canvas").getContext("webgl2", {
        failIfMajorPerformanceCaveat: true
    });
    if (!probe) {
        return false;
    }
    const info = probe.getExtension("WEBGL_debug_renderer_info");
    const name = String(probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER));
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(name);
};
