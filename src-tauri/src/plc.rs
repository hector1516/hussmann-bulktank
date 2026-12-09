use plctag::{RawTag, ValueExt};

#[tauri::command]
pub fn plc_read_tag(gateway: String, tag_path: String, timeout_ms: Option<u32>) -> Result<String, String> {
    let timeout = timeout_ms.unwrap_or(1000);
    let path = format!("protocol=ab-eip&plc=controllogix&path=1,0&gateway={}&name={}&elem_count=1&elem_size=16", gateway, tag_path);
    let tag = RawTag::new(path, timeout).map_err(|e| e.to_string())?;
    let status = tag.read(timeout);
    if !status.is_ok() {
        return Err(format!("PLC read status: {}", status.decode()));
    }
    let v: u16 = tag.get_value(0).map_err(|e| e.to_string())?;
    Ok(v.to_string())
}

#[tauri::command]
pub fn plc_test(gateway: String) -> Result<String, String> {
    Ok(format!("Gateway {} configurado. Usa plc_read_tag para leer un tag.", gateway))
}