-- OBS Mask Generator | Optional local scene setup
-- Add this file in OBS Studio via Tools > Scripts. No network or filesystem writes.
local obs = obslua
local slots = {
    {"start", "Starting Soon"}, {"break", "Be Right Back"},
    {"end", "Stream Ending"}, {"offline", "Offline"}
}
local paths = {}
local prefix = "Stream"
local function exists(name)
    local source = obs.obs_get_source_by_name(name)
    if source == nil then return false end
    obs.obs_source_release(source)
    return true
end

local function add_scene(name, file, canvas)
    if exists(name) or exists(name .. " - clip") then return false end
    local settings = obs.obs_data_create()
    obs.obs_data_set_string(settings, "local_file", file)
    obs.obs_data_set_bool(settings, "is_local_file", true)
    obs.obs_data_set_bool(settings, "looping", true)
    obs.obs_data_set_bool(settings, "restart_on_activate", true)
    obs.obs_data_set_bool(settings, "close_when_inactive", true)
    local clip = obs.obs_source_create("ffmpeg_source", name .. " - clip", settings, nil)
    obs.obs_data_release(settings)
    if clip == nil then return false end
    -- Scene backgrounds should never introduce audio into a live mix.
    obs.obs_source_set_muted(clip, true)
    local scene = obs.obs_scene_create(name)
    if scene == nil then obs.obs_source_release(clip) return false end
    local item = obs.obs_scene_add(scene, clip)
    if item ~= nil then
        local bounds = obs.vec2()
        bounds.x, bounds.y = canvas.base_width, canvas.base_height
        obs.obs_sceneitem_set_alignment(item, 5) -- top (4) + left (1) in libobs
        obs.obs_sceneitem_set_bounds_type(item, obs.OBS_BOUNDS_SCALE_INNER)
        obs.obs_sceneitem_set_bounds_alignment(item, 0) -- center
        obs.obs_sceneitem_set_bounds(item, bounds)
    end
    obs.obs_source_release(clip)
    obs.obs_scene_release(scene)
    return item ~= nil
end

local function add_all(props, button)
    local message = obs.obs_properties_get(props, "status")
    local canvas = obs.obs_video_info()
    if not obs.obs_get_video_info(canvas) then return false end
    local added, skipped = 0, 0
    for _, slot in ipairs(slots) do
        local file = paths[slot[1]] or ""
        if file ~= "" then
            if add_scene(prefix .. " - " .. slot[2], file, canvas) then
                added = added + 1
            else
                skipped = skipped + 1
            end
        end
    end
    local text = string.format("Added %d scenes. Skipped %d. Existing names are kept.", added, skipped)
    if added + skipped == 0 then text = "Choose at least one local video first." end
    obs.obs_property_set_description(message, text)
    obs.obs_property_set_visible(message, true)
    obs.script_log(obs.LOG_INFO, text)
    return true
end

function script_description()
    return "Select local videos from your extracted pack. Add scenes creates new silent, looping scenes in this collection. Existing scenes and inputs are left alone. Use a new prefix for each pack."
end

function script_update(settings)
    prefix = obs.obs_data_get_string(settings, "prefix"):match("^%s*(.-)%s*$")
    if prefix == "" then prefix = "Stream" end
    for _, slot in ipairs(slots) do
        paths[slot[1]] = obs.obs_data_get_string(settings, slot[1])
    end
end

function script_properties()
    local props = obs.obs_properties_create()
    obs.obs_properties_add_text(props, "prefix", "Scene prefix (optional)", obs.OBS_TEXT_DEFAULT)
    for _, slot in ipairs(slots) do
        obs.obs_properties_add_path(props, slot[1], slot[2], obs.OBS_PATH_FILE, "Video (*.webm *.mp4 *.mov *.mkv)", nil)
    end
    obs.obs_properties_add_button(props, "add", "Add scenes", add_all)
    local status = obs.obs_properties_add_text(props, "status", "Choose one or more videos.", obs.OBS_TEXT_INFO)
    obs.obs_property_set_visible(status, false)
    return props
end
