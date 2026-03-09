import { cargarProductos, editarProducto } from "./Productos.js";
//Variable para capturar el arreglo de productos
let listaProductos = [];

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
                            src="${producto.img ? '../view/img/producto1.jpeg' : producto.img}" 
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
                            <div class="mt-auto d-grid gap-2">
                                <button 
                                    class="btn btn-primary ver-producto"
                                    data-id="${producto.id}">
                                    Ver producto
                                </button>
                                <button 
                                    class="btn btn-warning editar-producto"
                                    data-id="${producto.id}">
                                    Editar
                                </button>
                                <button 
                                    class="btn btn-danger eliminar-producto"
                                    data-id="${producto.id}">
                                    Eliminar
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
    const botonesEditar = document.querySelectorAll(".editar-producto");
    const botonesEliminar = document.querySelectorAll(".eliminar-producto");
    //Se recorre los botones y se asigna su respectovo evento, se captura su id y el objeto del producto
    botonesVer.forEach(boton => {
        boton.addEventListener("click", () => {
            const id = Number(boton.getAttribute("data-id"));
            const producto = listaProductos.find(p => p.id === id);

            if (!producto) return;
            mostrarModalProducto(producto);
        });
    });
    //Se recorre los botones y se asigna su respectovo evento, se captura su id y el objeto del producto
    botonesEditar.forEach(boton => {
        boton.addEventListener("click", () => {
            const id = Number(boton.getAttribute("data-id"));
            const producto = listaProductos.find(p => p.id === id);

            if (!producto) return;
            //Se carga formulari de edicion
            cargarFormularioEdicion(producto);
        });
    });
    //Se recorre los botones y se asigna su respectovo evento, se captura su id y el objeto del producto
    botonesEliminar.forEach(boton => {
        boton.addEventListener("click", () => {
            const id = Number(boton.getAttribute("data-id"));
            //Se elimina el producto
            eliminarProducto(id);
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
    //Se asignan los valores a los atributos para mostrar la informacion del producto
    modalImg.src = producto.img ? producto.img : "../img/default.jpg";
    modalImg.alt = producto.nombre;
    modalNombre.textContent = producto.nombre;
    modalDescripcion.textContent = producto.descripcion;
    modalPrecio.textContent = `$${Number(producto.precio).toLocaleString("es-CO")}`;
    modalCantidad.textContent = producto.cantidad;
    modalEstado.textContent = producto.estado ? "Disponible" : "Agotado";
    //Se crea el modal y se renderiza
    const elementoModal = document.getElementById("modalProducto");
    const modal = new bootstrap.Modal(elementoModal);
    modal.show();
}

//Se carga el formulario y se renderiza el modal con los valores del producto
function cargarFormularioEdicion(producto) {
    document.getElementById("productoId").value = producto.id;
    document.getElementById("sku").value = producto.sku;
    document.getElementById("nombre").value = producto.nombre;
    document.getElementById("descripcion").value = producto.descripcion;
    document.getElementById("precio").value = producto.precio;
    document.getElementById("cantidad").value = producto.cantidad;
    document.getElementById("estado").value = String(producto.estado);
    document.getElementById("img").value = producto.img;

    document.getElementById("tituloFormulario").textContent = "Editar producto";

    const modalForm = new bootstrap.Modal(document.getElementById("modalFormulario"));
    modalForm.show();
}
//Funciòn para borrar el valor de los campos del formulario
function limpiarFormulario() {
    document.getElementById("productoId").value = "";
    document.getElementById("sku").value = "";
    document.getElementById("nombre").value = "";
    document.getElementById("descripcion").value = "";
    document.getElementById("precio").value = "";
    document.getElementById("cantidad").value = "";
    document.getElementById("estado").value = "true";
    document.getElementById("img").value = "";
}
//Fncioòn para craear un nuevo Id para productos nuevos
function generarNuevoId() {
    if (listaProductos.length === 0) return 1;
    return Math.max(...listaProductos.map(producto => producto.id)) + 1;
}
//Funcion para guardar los productos modificados op productos nuevos
function guardarProducto() {
    //Se capturan los valores de los inputs
    const id = document.getElementById("productoId").value;
    const sku = document.getElementById("sku").value.trim();
    const nombre = document.getElementById("nombre").value.trim();
    const descripcion = document.getElementById("descripcion").value.trim();
    const precio = document.getElementById("precio").value.trim();
    const cantidad = document.getElementById("cantidad").value.trim();
    const estado = document.getElementById("estado").value === "true";
    const img = document.getElementById("img").value.trim();
    //Se valida que el formulario tenga todos. los campos diligenciados
    if (!sku || !nombre || !descripcion || !precio || !cantidad || !img) {
        alert("Todos los campos son obligatorios");
        return;
    }
    //Se crea el objeto con la interface de producto
    const producto = {
        id: id ? Number(id) : generarNuevoId(),
        sku: Number(sku),
        nombre,
        descripcion,
        precio,
        estado,
        cantidad: Number(cantidad),
        img
    };
    //Se verifica si el producto existe o se debe crear
    if (id) {
        const indice = listaProductos.findIndex(p => p.id === Number(id));
        if (indice !== -1) {
            listaProductos[indice] = producto;
        }
    } else {
        listaProductos.push(producto);
    }
    //Se cre o actualiza el producto en el localstorage
    const dataActualizada = editarProducto(listaProductos);
    //Se actualiza el arreglo de productos 
    listaProductos = dataActualizada.productos;
    //Se oculta el modal
    const modal = bootstrap.Modal.getInstance(document.getElementById("modalFormulario"));
    modal.hide();
    //Se limpiian los campos y se actualizan los arreglos en toda la pagina web
    limpiarFormulario();
    verProductos();
}
//Funcion para eliminar los productos
function eliminarProducto(id) {
    //Confirmaciòn de liminación
    const confirmar = confirm("¿Deseas eliminar este producto?");
    if (!confirmar) return;
    listaProductos = listaProductos.filter(producto => producto.id !== id);

    const dataActualizada = editarProducto(listaProductos);
    listaProductos = dataActualizada.productos;

    verProductos();
}
//Se asignan los eventos de los botones del formulario de guardar/actualizar
function asignarEventosFormulario() {
    const btnNuevoProducto = document.getElementById("btnNuevoProducto");
    const btnGuardarProducto = document.getElementById("btnGuardarProducto");

    btnNuevoProducto.addEventListener("click", () => {
        limpiarFormulario();
        document.getElementById("tituloFormulario").textContent = "Nuevo producto";

        const modalForm = new bootstrap.Modal(document.getElementById("modalFormulario"));
        modalForm.show();
    });

    btnGuardarProducto.addEventListener("click", guardarProducto);
}

asignarEventosFormulario();
verProductos();