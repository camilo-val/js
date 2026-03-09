const item = "productos";

export async function cargarProductos() {
    try {
        const productosGuardados = localStorage.getItem(item);
        //Se valida que el localstorage no tenga data almacenada
        if (productosGuardados) {
            return {
                productos: JSON.parse(productosGuardados)
            };
        }
        //Si no hay data lee el archivo json mediante fecth y con await espera a que se complete el proceso
        const response = await fetch("../productos.json");
        const data = await response.json();
        //Se carga el json en localstorage
        localStorage.setItem(item, JSON.stringify(data.productos));
        //Se retornan los productos
        return {
            productos: data.productos
        };
    } catch (error) {
        console.error("Error al cargar productos:", error);
        return {
            productos: []
        };
    }
}
//Se modifican los porudctos en local storage
export function editarProducto(productos) {
    localStorage.setItem(item, JSON.stringify(productos));
    return {
        productos: JSON.parse(localStorage.getItem(item)) || []
    };
}
//Obtiene productos del localStorage
export function obtenerProductos() {
    return {
        productos: JSON.parse(localStorage.getItem(item)) || []
    };
}
//Elimina los productos del localstorage
export function limpiarStorageProductos() {
    localStorage.removeItem(item);
}