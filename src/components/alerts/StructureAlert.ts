import Swal from 'sweetalert2'
import { type GenerateStructureResponse } from '@/interfaces/AcademicCycle/AcademicCycleInterface';

export const StructureAlert = (result: GenerateStructureResponse) => {
    const lines = [...result.createdCourses, ...result.skippedSubjects].map(r => `${r.subjectName}: ${r.detail}`);

    const list = document.createElement('div');
    list.style.whiteSpace = 'pre-line';
    list.textContent = lines.join('\n');

    return Swal.fire({
        title: `${result.coursesCreated} cursos y ${result.periodsCreated} periodos creados`,
        html: list,
        icon: 'success',
        customClass: {
            popup: 'cont_pop',
            title: 'title_alert',
            icon: 'icon_alert'
        }
    });
}
