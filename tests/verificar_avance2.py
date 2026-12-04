"""Casos nuevos del Avance 2. Invocar solo desde el runner de base QA aislada."""
from datetime import datetime, timezone, timedelta

def verificar_avance2(call, admin, coord, solic):
    def q(method, path, body=None, t=admin, s=200):
        return call(method, path, body, expected=s, token=t)
    cat=q('POST','CategoriaActivo',{'nombre':'QA Cierre','intervaloMantenimientoKm':1000,'umbralAvisoPreventivo':80},s=201)
    def asset(code,estado=0):return q('POST','Activo',{'codigo':code,'nombre':'Unidad QA Cierre','fechaAdquisicion':'2024-01-01','valorReferencia':100000,'estado':estado,'kilometrajeActual':0,'categoriaActivoId':cat['id']},s=201)
    a=asset('VEH-CIERRE-301')
    assert q('GET',f"Activo/{a['id']}/preventivo")['estadoPreventivo']=='Sin lecturas'
    q('POST',f"Activo/{a['id']}/lecturas",{'kilometraje':850},coord,403)
    q('POST',f"Activo/{a['id']}/lecturas",{'kilometraje':850},s=201)
    assert q('GET',f"Activo/{a['id']}/preventivo")['estadoPreventivo']=='Próximo'
    q('POST',f"Activo/{a['id']}/lecturas",{'kilometraje':849},s=409)
    q('PUT',f"Activo/{a['id']}/regla-preventiva",{'intervaloKm':0},s=400)
    q('POST',f"Preventivo/{a['id']}/generar",{},coord,403)
    created=q('POST',f"Preventivo/{a['id']}/generar",{},s=201)
    q('POST',f"Preventivo/{a['id']}/generar",{},s=409)
    o=next(x for x in q('GET','OrdenMantenimiento') if x['codigo']==created['codigo']);oid=o['id'];path=f'OrdenMantenimiento/{oid}'
    esp=q('GET','Especialidad')[0]['id']
    q('PATCH',path+'/estado',{'estado':1,'especialidadRequeridaId':esp},s=400)
    q('PATCH',path+'/estado',{'estado':1,'especialidadRequeridaId':esp,'diagnostico':'Diagnóstico sin prioridad'},s=400)
    q('PATCH',path+'/estado',{'estado':1,'especialidadRequeridaId':esp,'diagnostico':'Revisión para cierre QA','prioridad':'Media'},coord)
    past=(datetime.now(timezone.utc)-timedelta(days=1)).isoformat().replace('+00:00','Z')
    q('PATCH',path+'/estado',{'estado':2,'fechaProgramada':past},s=400)
    future=(datetime.now(timezone.utc)+timedelta(days=1)).isoformat().replace('+00:00','Z')
    q('PATCH',path+'/estado',{'estado':2,'fechaProgramada':future})
    q('PATCH',path+'/estado',{'estado':4},coord)
    q('POST','OrdenMantenimiento',{'activoId':a['id'],'motivo':'Normal no permitida','tipoMantenimiento':'Correctivo','prioridad':'Media'},solic,409)
    em=q('POST','OrdenMantenimiento',{'activoId':a['id'],'motivo':'Emergencia permitida','tipoMantenimiento':'Emergencia','prioridad':'Alta'},solic,201)
    q('PATCH',f"OrdenMantenimiento/{em['id']}/estado",{'estado':7,'observacion':'Caso de excepción verificado.'})
    tech=q('GET',path+'/tecnicos-elegibles',t=coord)
    assert tech
    q('POST',path+'/tecnicos',{'tecnicoId':tech[0]['id'],'horasTrabajadas':400.01},coord,400)
    q('POST',path+'/tecnicos',{'tecnicoId':tech[0]['id'],'horasTrabajadas':2},coord)
    r=q('POST','Repuesto',{'codigo':'REP-CIERRE-301','nombre':'Pieza cierre QA','unidadMedida':'Unidad','stockActual':1,'stockMinimo':2},s=201)
    for n,price,days in [('A',100,10),('B',110,0),('C',1000,3)]:
     p=q('POST','Proveedor',{'nombre':'Proveedor cierre '+n},s=201)
     q('POST',f"Repuesto/{r['id']}/proveedores",{'proveedorId':p['id'],'precioOfrecido':price,'tiempoEntregaDias':days},s=201)
    rank=q('GET',f"Repuesto/{r['id']}/scoring")
    assert rank[0]['precio']==110 and rank[0]['recomendado']
    q('POST',path+'/repuestos',{'repuestos':[{'repuestoId':r['id'],'cantidad':3}]},coord)
    detail=q('GET',path); assert detail['estadoActual']==5 and not any(x['estado']==4 for x in detail['accionesDisponibles'])
    assert q('GET',f"Repuesto/{r['id']}")['stockActual']==1
    q('PATCH',path+'/estado',{'estado':4},s=409)
    q('POST',f"Repuesto/{r['id']}/entradas",{'cantidad':2,'observacion':'Reposición QA'},coord,403)
    q('POST',f"Repuesto/{r['id']}/entradas",{'cantidad':2,'observacion':'Reposición QA'},s=201)
    detail=q('GET',path); assert any(x['estado']==4 for x in detail['accionesDisponibles'])
    q('PATCH',path+'/estado',{'estado':4},coord)
    assert q('GET',f"Repuesto/{r['id']}")['stockActual']==0
    cost=q('GET',f'Reportes/ordenes/{oid}/costos')
    assert cost['totales']['repuestos']==330 and not cost['definitivo']
    q('PATCH',path+'/estado',{'estado':6},coord)
    assert q('GET',f"Activo/{a['id']}/preventivo")['porcentajeUso']==0
    assert q('GET',f'Reportes/ordenes/{oid}/costos')['definitivo']
    q('GET','Reportes/dashboard',t=coord,s=403);q('GET','Reportes/dashboard',t=solic,s=403)
    q('GET','Reportes/dashboard?desde=2026-12-05&hasta=2026-12-01',s=400)
    dashboard=q('GET','Reportes/dashboard');assert len(dashboard['ordenesPorEstado'])==8
    q('GET','OrdenMantenimiento/buscar?PageNumber=0',s=400)
    q('GET','OrdenMantenimiento/buscar?Estado=6&PageSize=1')
    off=asset('VEH-CIERRE-302',3)
    q('POST','OrdenMantenimiento',{'activoId':off['id'],'motivo':'No permitido','tipoMantenimiento':'Emergencia','prioridad':'Alta'},s=409)
    q('GET',f'Reportes/ordenes/{oid}/costos',t=solic,s=403)
    historial = q('GET',path+'/historial/paginado?PageSize=2')
    assert len(historial)==2 and historial[0]['estadoNuevo']==6
    assert historial[0]['usuarioNombre']
    q('GET',path+'/historial/paginado?PageNumber=0',s=400)
    assert q('GET','Catalogos/configuracion')['signalRInvestigacion'] is False
    assert any(t['cantidadEspecialidades'] > 0 for t in q('GET','Tecnico'))
    assert all(x['id'] > 0 for x in q('GET', f"Activo/{a['id']}")['ordenes'])
