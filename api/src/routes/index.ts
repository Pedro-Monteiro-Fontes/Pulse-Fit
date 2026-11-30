import { Router } from 'express';
import alunoRoutes from './alunoRoutes';
import authRoutes from './authRoutes';
import instrutorRoutes from './instrutorRoutes';
import matriculaRoutes from './matriculaRoutes';
import modalidadeRoutes from './modalidadeRoutes';

const router = Router();

router.use('/instrutores', instrutorRoutes);
router.use('/modalidades', modalidadeRoutes);
router.use('/alunos', alunoRoutes);
router.use('/matriculas', matriculaRoutes);
router.use('/auth', authRoutes);

export default router;
