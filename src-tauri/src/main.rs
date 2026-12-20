#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use rusqlite::Connection;
use tauri::Manager;

fn database(app: &tauri::AppHandle) -> Result<Connection, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let db = Connection::open(dir.join("carreira.sqlite3")).map_err(|e| e.to_string())?;
    db.execute_batch("CREATE TABLE IF NOT EXISTS saves(slot TEXT PRIMARY KEY, data TEXT NOT NULL)")
        .map_err(|e| e.to_string())?;
    Ok(db)
}
#[tauri::command]
fn save(app: tauri::AppHandle, slot: String, data: String) -> Result<(), String> {
    database(&app)?
        .execute(
            "INSERT OR REPLACE INTO saves VALUES (?1,?2)",
            rusqlite::params![slot, data],
        )
        .map_err(|e| e.to_string())?;
    Ok(())
}
#[tauri::command]
fn load(app: tauri::AppHandle, slot: String) -> Result<Option<String>, String> {
    use rusqlite::OptionalExtension;
    database(&app)?
        .query_row("SELECT data FROM saves WHERE slot=?1", [slot], |r| r.get(0))
        .optional()
        .map_err(|e| e.to_string())
}
fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![save, load])
        .run(tauri::generate_context!())
        .expect("Falha ao abrir Star Evolution");
}
