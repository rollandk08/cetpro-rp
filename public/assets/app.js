$(function(){
  const currentPage=new URLSearchParams(location.search).get('p');
  const productModal=$('#productModal');
  $('.fa-file-chart-column').removeClass('fa-file-chart-column').addClass('fa-chart-column');
  $('a[href*="export.php"][href*="f=pdf"]').each(function(){$(this).attr('href',$(this).attr('href').replace('export.php','export_pdf.php'));});
  const purchaseForm=$('form input[name="action"][value="compra"]').closest('form');
  if(purchaseForm.length){
    const provider=purchaseForm.find('select[name="proveedor_id"]'), place=purchaseForm.find('input[name="lugar"]');
    provider.removeAttr('required');
    if(!provider.find('option[value=""]').length) provider.prepend('<option value="">Sin proveedor (solo lugar de compra)</option>');
    purchaseForm.on('submit',function(){const selected=provider.find(':selected').text().trim();if(provider.val()){const value=place.val().trim();if(!value)place.val('Proveedor: '+selected);else if(!value.startsWith('Proveedor:'))place.val('Proveedor: '+selected+' | Lugar: '+value);}});
  }
  $('.modal .btn-close').attr('type','button');
  $(document).on('click','.modal .btn-close',function(e){e.preventDefault();});
  if(purchaseForm.length){
    purchaseForm.find('.line').each(function(){const line=$(this),product=line.find('.product-select').closest('[class*=col-md]');if(line.find('[name="detalle_compra[]"]').length)return;product.removeClass('col-md-5').addClass('col-md-4');line.find('[name="cantidad[]"]').closest('[class*=col-md]').removeClass('col-md-2').addClass('col-md-2');line.find('[name="costo[]"]').closest('[class*=col-md]').removeClass('col-md-3').addClass('col-md-2');line.find('.remove-line').closest('[class*=col-md]').removeClass('col-md-2').addClass('col-md-1');$('<div class="col-md-3"><input class="form-control" name="detalle_compra[]" placeholder="Color, tipo, medida o detalle"></div>').insertAfter(product);});
  }
  $('.product-select option').each(function(){$(this).text($(this).text().replace(/^#\d+\s*[·.-]\s*/,''));});
  const saleForm=$('form input[name="action"][value="venta"]').closest('form');
  if(saleForm.length){
    saleForm.find('.line').each(function(){const line=$(this),product=line.find('.product-select').closest('[class*=col-md]');if(line.find('[name="detalle_venta[]"]').length)return;product.removeClass('col-md-5').addClass('col-md-4');line.find('[name="cantidad[]"]').closest('[class*=col-md]').removeClass('col-md-2').addClass('col-md-2');line.find('[name="precio[]"]').closest('[class*=col-md]').removeClass('col-md-3').addClass('col-md-2');line.find('.remove-line').closest('[class*=col-md]').removeClass('col-md-2').addClass('col-md-1');$('<div class="col-md-3"><input class="form-control" name="detalle_venta[]" placeholder="Color, tipo, medida o detalle"></div>').insertAfter(product);});
  }
  // El detalle/color pertenece al producto y se muestra unido al nombre en compras y ventas.
  [purchaseForm,saleForm].forEach(function(form){if(!form.length)return;form.find('[name="detalle_compra[]"],[name="detalle_venta[]"]').closest('[class*=col-md]').remove();form.find('.line').each(function(){const line=$(this);line.find('.product-select').closest('[class*=col-md]').removeClass('col-md-4').addClass('col-md-5');line.find('[name="costo[]"],[name="precio[]"]').closest('[class*=col-md]').removeClass('col-md-2').addClass('col-md-3');line.find('.remove-line').closest('[class*=col-md]').removeClass('col-md-1').addClass('col-md-2');});});
  if(productModal.length){ const detail=$('input[name="detalle"]');detail.closest('.col-md-6').show();detail.closest('.col-md-6').find('label').text('Detalle / color');detail.attr('placeholder','Ej. Azul, negro, papel bond A4, punta fina'); }
  $.getJSON('productos_opciones.php').done(function(items){const map={};items.forEach(x=>map[x.id]=x);$('.product-select option, select[name="producto_id"] option').each(function(){const option=$(this),p=map[option.val()];if(!p)return;option.text(p.nombre+' - '+(p.especialidad||p.detalle||''));});});
  if(currentPage==='compra'){ location.replace('index.php?p=compras'); return; }
  if(currentPage==='venta'){ location.replace('index.php?p=ventas'); return; }
  if(currentPage==='proveedores'){
    $('.page-title h2').text('Proveedores');
    $('.page-title p').text('CRUD de proveedores frecuentes. El lugar se registra libremente en cada compra.');
    $('input[name="direccion"]').prev('label').text('Dirección del proveedor');
  }
  if(currentPage==='reportes' && !new URLSearchParams(location.search).has('desde')){
    const today=new Date().toISOString().slice(0,10);location.replace('index.php?p=reportes&desde='+today+'&hasta='+today);return;
  }
  $('form input[name="action"][value="compra"]').siblings('input[name="return"]').val('compras');
  $('form input[name="action"][value="venta"]').siblings('input[name="return"]').val('ventas');
  if(currentPage==='reportes'){
    const params=new URLSearchParams(location.search), from=params.get('desde'), to=params.get('hasta');
    const reportForm=$('form input[name="p"][value="reportes"]').closest('form');
    if(reportForm.length && !$('#excelDetallado').length){ reportForm.find('.d-flex a.btn-outline-success').remove(); reportForm.find('.d-flex').append('<a id="excelDetallado" class="btn btn-success" href="exportar_reporte_detallado.php?desde='+encodeURIComponent(from)+'&hasta='+encodeURIComponent(to)+'"><i class="fa-solid fa-file-excel"></i> Excel detallado</a>'); }
    const esc=v=>$('<div>').text(v??'').html(), money=v=>'S/ '+Number(v||0).toLocaleString('es-PE',{minimumFractionDigits:2,maximumFractionDigits:2});
    const productTable=(rows,empty)=>'<div class="card table-card mb-4"><table class="table"><thead><tr><th>Producto</th><th>Detalle / marca / especialidad</th><th>Unidad</th><th>Cantidad</th><th>Monto</th></tr></thead><tbody>'+(rows.length?rows.map(r=>'<tr><td><b>'+esc(r.producto)+'</b></td><td>'+esc(r.especialidad||r.detalle)+'</td><td>'+esc(r.unidad)+'</td><td>'+esc(r.cantidad)+'</td><td>'+money(r.monto)+'</td></tr>').join(''):'<tr><td colspan="5" class="text-center text-muted py-4">'+empty+'</td></tr>')+'</tbody></table></div>';
    $.getJSON('reportes_detalle.php',{desde:from,hasta:to}).done(data=>{
      const gastos='<div class="card table-card mb-4"><table class="table"><thead><tr><th>Fecha</th><th>Concepto</th><th>Motivo</th><th>Responsable</th><th>Monto</th></tr></thead><tbody>'+(data.gastos.length?data.gastos.map(r=>'<tr><td>'+esc(r.fecha)+'</td><td>'+esc(r.concepto)+'</td><td>'+esc(r.motivo)+'</td><td>'+esc(r.responsable)+'</td><td>'+money(r.monto)+'</td></tr>').join(''):'<tr><td colspan="5" class="text-center text-muted py-4">No hay gastos en el periodo.</td></tr>')+'</tbody></table></div>';
      const flujo='<div class="card table-card"><table class="table"><thead><tr><th>Fecha</th><th>Tipo</th><th>Detalle</th><th>Ingreso</th><th>Egreso</th></tr></thead><tbody>'+(data.flujo.length?data.flujo.map(r=>'<tr><td>'+esc(r.fecha)+'</td><td><span class="badge '+(r.tipo==='Ingreso'?'text-bg-success':'text-bg-danger')+'">'+esc(r.tipo)+'</span></td><td>'+esc(r.detalle)+'</td><td>'+money(r.ingreso)+'</td><td>'+money(r.egreso)+'</td></tr>').join(''):'<tr><td colspan="5" class="text-center text-muted py-4">No hay movimientos de dinero en el periodo.</td></tr>')+'</tbody></table></div>';
      const detail=$('<section class="report-detail mt-4"><div class="page-title"><div><h2>Detalle del periodo</h2><p>Ingresos y egresos vinculados directamente a los productos y sus unidades de medida.</p></div></div><h5 class="mb-3"><i class="fa-solid fa-arrow-trend-up text-success"></i> Ingresos por ventas y producto</h5>'+productTable(data.ventas,'No hay ventas en el periodo.')+'<h5 class="mb-3"><i class="fa-solid fa-cart-shopping text-primary"></i> Compras por producto y unidad</h5>'+productTable(data.compras,'No hay compras en el periodo.')+'<h5 class="mb-3"><i class="fa-solid fa-receipt text-danger"></i> Gastos generales</h5>'+gastos+'<h5 class="mb-3"><i class="fa-solid fa-chart-line text-primary"></i> Flujo de dinero</h5>'+flujo+'</section>');
      $('.panel-card').last().after(detail);
      const numberAt=(cell)=>Number($(cell).text().replace(/[^0-9,.-]/g,'').replace(/,/g,''))||0;
      detail.find('table').each(function(index){const table=$(this),rows=table.find('tbody tr').filter(function(){return $(this).children('td').length>1;});if(!rows.length)return;let footer='';if(index<2){let qty=0,total=0;rows.each(function(){qty+=numberAt($(this).children().eq(3));total+=numberAt($(this).children().eq(4));});footer='<tr class="fw-bold table-light"><td colspan="3">TOTAL</td><td>'+qty.toFixed(2)+'</td><td>'+money(total)+'</td></tr>';}else if(index===2){let total=0;rows.each(function(){total+=numberAt($(this).children().eq(4));});footer='<tr class="fw-bold table-light"><td colspan="4">TOTAL GASTOS GENERALES</td><td>'+money(total)+'</td></tr>';}else{let ingreso=0,egreso=0;rows.each(function(){ingreso+=numberAt($(this).children().eq(3));egreso+=numberAt($(this).children().eq(4));});footer='<tr class="fw-bold table-light"><td colspan="3">TOTAL / SALDO: '+money(ingreso-egreso)+'</td><td>'+money(ingreso)+'</td><td>'+money(egreso)+'</td></tr>';}table.append('<tfoot>'+footer+'</tfoot>');});
    });
  }
  if(productModal.length && !$('#marca_producto').length){
    const detail=$('input[name="detalle"]');
    detail.closest('.col-md-6').find('label').text('Color / detalle');
    detail.attr('placeholder','Ej. Azul, punta fina');
    detail.closest('.col-md-6').after('<div class="col-md-6"><label>Marca</label><input id="marca_producto" class="form-control" placeholder="Ej. Artesco, BIC, Faber-Castell"></div>');
    productModal.find('form').on('submit',function(){const name=$('#nombre'), brand=$('#marca_producto').val().trim();if(brand){name.val(name.val().replace(/\s*\([^)]*\)\s*$/,'').trim()+' ('+brand+')');}});
    $('.edit-product').on('click',function(){setTimeout(function(){const name=$('#nombre'),match=name.val().match(/^(.*?)\s*\(([^)]*)\)\s*$/);$('#marca_producto').val(match?match[2]:'');if(match)name.val(match[1].trim());},0);});
  }
  const notice=$('.alert').first();
  if(notice.length){
    const isError=notice.hasClass('alert-danger'), message=notice.clone().children('.btn-close').remove().end().text().trim();
    notice.remove();
    const modal=$('<div class="modal fade" id="noticeModal" tabindex="-1"><div class="modal-dialog modal-dialog-centered"><div class="modal-content border-0 shadow"><div class="modal-body text-center p-4"><div class="mb-3 fs-1 '+(isError?'text-danger':'text-success')+'"><i class="fa-solid '+(isError?'fa-circle-exclamation':'fa-circle-check')+'"></i></div><h5 class="mb-2">'+(isError?'No se pudo completar':'Registro realizado')+'</h5><p class="text-secondary mb-4"></p><button type="button" class="btn '+(isError?'btn-danger':'btn-primary')+' px-4" data-bs-dismiss="modal">Aceptar</button></div></div></div></div>');
    modal.find('p').text(message);$('body').append(modal);new bootstrap.Modal(modal[0]).show();
  }
  $('<style>.sidebar{display:flex;flex-direction:column;overflow:hidden}.sidebar nav{overflow-y:auto;flex:1;padding-bottom:12px}.side-foot{position:static;margin:12px 8px 0;flex:0 0 auto}</style>').appendTo('head');
  const cashState=$('.cash-status b');
  $('.cash-status .badge').remove();
  if(cashState.text().trim()==='Sin apertura'){
    cashState.text('Sin apertura');
    $('.cash-status').css({'background-color':'#fff3cd','border-color':'#ffe08a'});
  }
  $('<style>.sidebar nav::-webkit-scrollbar{width:7px}.sidebar nav::-webkit-scrollbar-track{background:transparent}.sidebar nav::-webkit-scrollbar-thumb{background:#61c8e1;border-radius:8px}.sidebar nav{scrollbar-color:#61c8e1 transparent;scrollbar-width:thin}</style>').appendTo('head');
  $('.side-foot').html('<a href="?logout=1"><i class="fa-solid fa-right-from-bracket"></i> Cerrar sesi&oacute;n</a><span>Sistema de control 2026</span>');
  if(!$('.sidebar nav a[href="kardex.php"]').length){ $('<a href="kardex.php"><i class="fa-solid fa-book"></i>Kardex</a>').insertAfter('.sidebar nav a[href="?p=stock"]'); }
  if(location.pathname.toLowerCase().endsWith('/kardex.php')){
    $('.sidebar nav').html('<a href="index.php"><i class="fa-solid fa-chart-pie"></i>Panel principal</a><a href="index.php?p=ventas"><i class="fa-solid fa-cash-register"></i>Ventas</a><a href="index.php?p=compras"><i class="fa-solid fa-cart-shopping"></i>Compras</a><a href="index.php?p=stock"><i class="fa-solid fa-boxes-stacked"></i>Gesti&oacute;n de stock</a><a class="active" href="kardex.php"><i class="fa-solid fa-book"></i>Kardex</a><a href="index.php?p=devoluciones"><i class="fa-solid fa-arrow-rotate-left"></i>Devoluciones</a><a href="index.php?p=gastos"><i class="fa-solid fa-receipt"></i>Gastos generales</a><a href="index.php?p=caja"><i class="fa-solid fa-vault"></i>Apertura y cierre</a><a href="index.php?p=reportes"><i class="fa-solid fa-chart-column"></i>Reportes</a><a href="index.php?p=productos"><i class="fa-solid fa-tags"></i>Productos</a><a href="index.php?p=categorias"><i class="fa-solid fa-folder"></i>Categor&iacute;as</a><a href="index.php?p=unidades_medida"><i class="fa-solid fa-ruler-combined"></i>Unidades de medida</a><a href="index.php?p=responsables"><i class="fa-solid fa-users"></i>Responsables</a><a href="index.php?p=proveedores"><i class="fa-solid fa-truck"></i>Proveedores</a>');
  }
  if(location.pathname.toLowerCase().endsWith('/kardex.php')){
    const kardexQuery=new URLSearchParams(location.search), consulted=kardexQuery.has('desde')&&kardexQuery.has('hasta');
    const params=location.search||'?desde='+new Date().toISOString().slice(0,10)+'&hasta='+new Date().toISOString().slice(0,10);
    if(!$('#kardexExport').length)$('.page-title').append('<div id="kardexExport"><a class="btn btn-outline-success" href="exportar_kardex.php'+params+'&f=excel"><i class="fa-solid fa-file-excel"></i> Excel</a> <a class="btn btn-outline-danger" href="exportar_kardex_pdf.php'+params+'"><i class="fa-solid fa-file-pdf"></i> PDF</a></div>');
    if(!consulted)$('#kardexExport a').addClass('disabled').attr('aria-disabled','true').on('click',function(e){e.preventDefault();});
  }
  const menu=$('.sidebar nav'), savedScroll=sessionStorage.getItem('cetproSidebarScroll');
  if(savedScroll!==null) setTimeout(()=>menu.scrollTop(parseInt(savedScroll,10)||0),0);
  $(document).on('click','.sidebar nav a',function(){sessionStorage.setItem('cetproSidebarScroll',String(menu.scrollTop()));});
  $('.table-card table').each(function(){const table=$(this),heads=[];table.find('thead th').each(function(i){const label=$(this).text().trim();if(label&&i<$(this).parent().children().length-1)heads.push({i,label});});if(!heads.length)return;const tools=$('<div class="table-tools"><div class="search-wrap"><i class="fa-solid fa-magnifying-glass"></i><input type="search" class="form-control table-search" placeholder="Buscar en la tabla..."></div><select class="form-select table-sort"><option value="">Ordenar por...</option></select></div>');heads.forEach(h=>tools.find('.table-sort').append($('<option>').val(h.i).text(h.label+' (A-Z)')));table.before(tools);tools.find('.table-search').on('input',function(){const term=$(this).val().toLowerCase();table.find('tbody tr').each(function(){$(this).toggle($(this).text().toLowerCase().includes(term));});});tools.find('.table-sort').on('change',function(){const col=$(this).val();if(col==='')return;const rows=table.find('tbody tr').get();rows.sort((a,b)=>$(a).children().eq(col).text().trim().localeCompare($(b).children().eq(col).text().trim(),'es',{numeric:true}));$.each(rows,(_,row)=>table.find('tbody').append(row));});});
  $('.edit-simple').on('click',function(){const r=$(this).data('row');$('#simpleId').val(r.id);Object.keys(r).forEach(k=>$('#f_'+k).val(r[k]??''));$('#entryModal').modal('show');});
  $('.edit-product').on('click',function(){const r=$(this).data('row');['id','categoria_id','unidad_id','nombre','detalle','especialidad','precio_venta','stock_minimo'].forEach(k=>$('#'+(k==='id'?'productId':k)).val(r[k]??''));$('#productModal').modal('show');});
  $('#add-line').on('click',function(){const l=$('.line:first').clone();l.find('input').val('');l.find('[name="cantidad[]"]').val(1);l.find('select').val('');$('#lines').append(l);});
  $(document).on('click','.remove-line',function(){if($('.line').length>1)$(this).closest('.line').remove();});
  $(document).on('change','.product-select',function(){const p=$(this).find(':selected').data('price');if(p!==undefined)$(this).closest('.line').find('.unit-price').val(p);});
});
