import { cargarProductos, editarProducto } from "./Productos.js";

//Variables para capturar el arreglo de productos y id de producto actual
let listaProductos = [];
let productoActualId = null;

//Función para mostrar los productos
async function verProductos() {
    try {
        //Trae los datos, verifica en el metodo que el local storage no exista para saber si carga el json o toma el localstorage
        const data = await cargarProductos();
        //Captura div donde va a renderizar los productos
        const contenedor = document.getElementById("productos");
        // asigna los productos
        listaProductos = data.productos || [];

        //renderiza elemento en caso de no existir productos
        contenedor.innerHTML = "";

        if (listaProductos.length === 0) {
            contenedor.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-info text-center">
                        No hay productos para mostrar
                    </div>
                </div>
            `;
            return;
        }
        //Renderiza todos los productos con su respectiva imagen, nombre, precio, cantidad y estado
        listaProductos.forEach(producto => {
            contenedor.innerHTML += `
                <div class="col-md-3 mb-4">
                    <div class="card h-100 shadow">
                        <img 
                            src="${producto.img ? "../view/img/producto1.jpeg": producto.img}" 
                            class="card-img-top" 
                            alt="${producto.nombre}"
                            style="height: 220px; object-fit: cover;"
                        >
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title text-capitalize">${producto.nombre}</h5>
                            <p class="card-text">${producto.descripcion}</p>
                            <p class="fw-bold text-primary mb-2">
                                $${Number(producto.precio).toLocaleString("es-CO")}
                            </p>
                            <p>
                                <span class="badge ${producto.estado ? "bg-success" : "bg-danger"}">
                                    ${producto.estado ? "Disponible" : "Agotado"}
                                </span>
                            </p>
                            <p class="mb-2">
                                <strong>Cantidad:</strong> ${producto.cantidad}
                            </p>
                            <div class="mt-auto d-grid gap-2">
                                <button 
                                    class="btn btn-primary ver-producto"
                                    data-id="${producto.id}">
                                    Ver producto
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        //Se llama metodo con el cual se asigna los eventos a los botones creados
        asignarEventosBotones();
    } catch (error) {
        console.error("Error al renderizar productos:", error);
    }
}
//Metodo para asignar enventos a los botones de los produtos
function asignarEventosBotones() {
    //Se crea un array con todos los botones con esa clase
    const botonesVer = document.querySelectorAll(".ver-producto");
    //Se recorre los botones y se asigna su respectovo evento, se captura su id y el objeto del producto
    botonesVer.forEach(boton => {
        boton.addEventListener("click", () => {
            const id = Number(boton.getAttribute("data-id"));
            const producto = listaProductos.find(p => p.id === id);

            if (!producto) return;

            productoActualId = id;
            //Se muestra el producto individual con el producto
            mostrarModalProducto(producto);
        });
    });
}

//Fnción que trae el modal con la información del producto
function mostrarModalProducto(producto) {
    //Se capturan los id de los elementos del modal
    const modalImg = document.getElementById("modalImg");
    const modalNombre = document.getElementById("modalNombre");
    const modalDescripcion = document.getElementById("modalDescripcion");
    const modalPrecio = document.getElementById("modalPrecio");
    const modalCantidad = document.getElementById("modalCantidad");
    const modalEstado = document.getElementById("modalEstado");
    const btnComprar = document.getElementById("btnComprar");
    //Se asignan los valores a los atributos para mostrar la informacion del producto
    modalImg.src = producto.img ? "../view/img/producto1.jpeg": producto.img ;
    modalImg.alt = producto.nombre;
    modalNombre.textContent = producto.nombre;
    modalDescripcion.textContent = producto.descripcion;
    modalPrecio.textContent = `$${Number(producto.precio).toLocaleString("es-CO")}`;
    modalCantidad.textContent = producto.cantidad;
    modalEstado.textContent = producto.estado ? "Disponible" : "Agotado";
    //Se valida la cantidad del producto para habilitar o inhabilitar el boton de compar
    if (producto.estado && producto.cantidad > 0) {
        btnComprar.disabled = false;
        btnComprar.textContent = "Comprar";
    } else {
        btnComprar.disabled = true;
        btnComprar.textContent = "Sin stock";
    }
    //Se crea el modal y se renderiza
    const elementoModal = document.getElementById("modalProducto");
    const modal = bootstrap.Modal.getOrCreateInstance(elementoModal);
    modal.show();
}
//Función que permite cromprar el producto
function comprarProducto() {
    if (productoActualId === null) return;
    //Se obtiene el producto de la compra
    const producto = listaProductos.find(p => p.id === productoActualId);
    //Se valida que exista
    if (!producto) return;
    //Se valida que tenga unidades en stock
    if (!producto.estado || producto.cantidad <= 0) {
        alert("Este producto no tiene unidades disponibles.");
        return;
    }
    //Se descuenta unidad por compra
    producto.cantidad -= 1;
    //Se actualiza estado en caso de quedar sin stock
    if (producto.cantidad === 0) {
        producto.estado = false;
    }
    //Se actualizar en el localstorage
    const dataActualizada = editarProducto(listaProductos);
    //Se actualiza el arreglo de productos
    listaProductos = dataActualizada.productos || [];

    const productoActualizado = listaProductos.find(p => p.id === productoActualId);
    //Se actualiza en todos los llamados de la pagina
    verProductos();

    if (productoActualizado) {
        mostrarModalProducto(productoActualizado);
    }
    //Se indica que se realizo la compra
    alert("Producto comprado exitosamente.");
}
//Se agrega evento al boton de comprar
function cargarEventoComprar() {
    const btnComprar = document.getElementById("btnComprar");

    btnComprar.addEventListener("click", comprarProducto);
}
//Se muestran los productos
verProductos();
//Se agrega el evento de comprar
cargarEventoComprar();