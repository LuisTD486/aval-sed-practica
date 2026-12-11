-- Carga de datos FICTICIOS. Ejecutar SOLO con conexión privilegiada (panel SQL de Supabase / rol de servicio).
insert into public.catalogo_items (codigo, categoria, nombre, descripcion, costo_cop, tiempo_respuesta_horas, orden) values
('AV-01','Personas','Solicitud de vacaciones','Pide días de descanso y tu jefe directo los aprueba.',0,24,1),
('AV-02','Personas','Permiso laboral','Ausencias cortas por citas o trámites personales.',0,8,2),
('AV-03','Compras','Compra menor','Compras de bajo monto para el área.',15000,4,3),
('AV-04','Compras','Compra mayor','Compras que requieren doble aprobación.',45000,48,4),
('AV-05','Viajes','Anticipo de viaje','Dinero por adelantado para viajes de trabajo.',25000,24,5),
('AV-06','Gastos','Reembolso de gastos','Recupera lo que pagaste de tu bolsillo por trabajo.',10000,12,6),
('AV-07','Legal','Aprobación de contrato','Revisión y visto bueno antes de firmar.',60000,72,7),
('AV-08','Compras','Alta de proveedor','Registro de un proveedor nuevo en la empresa.',35000,48,8)
on conflict (codigo) do nothing;
