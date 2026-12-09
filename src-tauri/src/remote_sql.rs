use tiberius::Client;
use tokio::net::TcpStream;
use tokio_util::compat::TokioAsyncWriteCompatExt;

pub async fn test_connection(conn_str: &str) -> Result<String, String> {
    let config = tiberius::Config::from_ado_string(conn_str).map_err(|e| e.to_string())?;
    let tcp = TcpStream::connect(config.get_addr()).await.map_err(|e| e.to_string())?;
    tcp.set_nodelay(true).ok();
    let mut client = Client::connect(config, tcp.compat_write()).await.map_err(|e| e.to_string())?;
    let _ = client.simple_query("SELECT 1").await.map_err(|e| e.to_string())?;
    Ok("OK".to_string())
}

pub async fn ensure_tables(conn_str: &str) -> Result<String, String> {
    let config = tiberius::Config::from_ado_string(conn_str).map_err(|e| e.to_string())?;
    let tcp = TcpStream::connect(config.get_addr()).await.map_err(|e| e.to_string())?;
    tcp.set_nodelay(true).ok();
    let mut client = Client::connect(config, tcp.compat_write()).await.map_err(|e| e.to_string())?;
    let ddl = r#"
        IF OBJECT_ID('log_bulk_sys','U') IS NULL
        CREATE TABLE log_bulk_sys (fechahora NVARCHAR(50), fecha NVARCHAR(20), hora NVARCHAR(20)
        , c01 NVARCHAR(50), c02 NVARCHAR(50), c03 NVARCHAR(50), c04 NVARCHAR(50), c05 NVARCHAR(50)
        , c06 NVARCHAR(50), c07 NVARCHAR(50), c08 NVARCHAR(50), c09 NVARCHAR(50), c10 NVARCHAR(50)
        , c11 NVARCHAR(50), c12 NVARCHAR(50), c13 NVARCHAR(50), c14 NVARCHAR(50), c15 NVARCHAR(50)
        , c16 NVARCHAR(50), c17 NVARCHAR(50), c18 NVARCHAR(50), c19 NVARCHAR(50), c20 NVARCHAR(50)
        , c21 NVARCHAR(50), c22 NVARCHAR(50), c23 NVARCHAR(50), c24 NVARCHAR(50), c25 NVARCHAR(50)
        , c26 NVARCHAR(50), c27 NVARCHAR(50), c28 NVARCHAR(50), c29 NVARCHAR(50), c30 NVARCHAR(50)
        , c31 NVARCHAR(50), c32 NVARCHAR(50), c33 NVARCHAR(50), c34 NVARCHAR(50), c35 NVARCHAR(50)
        , c36 NVARCHAR(50), c37 NVARCHAR(50), c38 NVARCHAR(50), c39 NVARCHAR(50), c40 NVARCHAR(50)
        , c41 NVARCHAR(50), c42 NVARCHAR(50), c43 NVARCHAR(50), c44 NVARCHAR(50), c45 NVARCHAR(50)
        , c46 NVARCHAR(50), c47 NVARCHAR(50), c48 NVARCHAR(50), c49 NVARCHAR(50), c50 NVARCHAR(50)
        , c51 NVARCHAR(50), c52 NVARCHAR(50), c53 NVARCHAR(50), c54 NVARCHAR(50), c55 NVARCHAR(50)
        , c56 NVARCHAR(50), c57 NVARCHAR(50), c58 NVARCHAR(50), c59 NVARCHAR(50), c60 NVARCHAR(50));
        IF OBJECT_ID('Queque','U') IS NULL
        CREATE TABLE Queque (id INT IDENTITY(1,1) PRIMARY KEY, fechahora NVARCHAR(50), usuariocorreo NVARCHAR(100), usuariopassword NVARCHAR(100), puerto NVARCHAR(10), destinatario NVARCHAR(200), ssl NVARCHAR(10), smtpservidor NVARCHAR(100), asunto NVARCHAR(200), mensaje NVARCHAR(MAX));
    "#;
    client.simple_query(ddl).await.map_err(|e| e.to_string())?;
    Ok("Tablas creadas/verificadas".to_string())
}