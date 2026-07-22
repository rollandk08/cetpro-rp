# CETPRO Ricardo Palma - Operacion diaria

Sistema local PHP y MySQL para compras, ventas, caja, inventario, kardex, devoluciones, gastos y reportes.

## Instalacion en otra PC con XAMPP

1. Copie la carpeta completa del proyecto a `C:\xampp\htdocs\CetproRP`.
2. Inicie Apache y MySQL desde XAMPP.
3. Abra phpMyAdmin e importe una sola vez `database/cetpro_rp.sql`.
4. Copie `config.example.php` como `config.php`. Para XAMPP estandar no cambie sus valores.
5. Abra `http://localhost/CetproRP/public/`.

La base creada se llama `cetpro_rp_operaciones` e incluye 14 tablas, usuario inicial y catalogos base. No incluye transacciones operativas.

Acceso inicial: `admin` / `password`. Cambie la clave luego de ingresar.

## Git y GitHub

El proyecto ya tiene repositorio Git local y `.gitignore`; `config.php` queda fuera del repositorio.

Para subirlo, cree un repositorio vacio en GitHub y ejecute desde esta carpeta:

```powershell
git add .
git commit -m "Sistema CETPRO Ricardo Palma"
git branch -M main
git remote add origin URL_DE_TU_REPOSITORIO
git push -u origin main
```

Bootstrap, jQuery y Font Awesome se guardan localmente en `public/assets/vendor`.
