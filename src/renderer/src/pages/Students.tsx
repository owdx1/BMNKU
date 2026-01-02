import { Student } from '@prisma/client';
import { useEffect, useState, useMemo } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationEllipsis,
} from '../components/ui/pagination';

const ITEMS_PER_PAGE = 50;

export function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        const data = await window.electron.ipcRenderer.invoke('get-all-students');
        setStudents(data);
      } catch (error) {
        console.error('Error fetching students:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  // Course information
  const courseInfo = {
    instructor: 'Çağatay Berke Erdaş',
    code: 'BİL300',
    name: 'STAJ I',
    section: '1',
    academicYear: '2025 - 2026 AKADEMİK YILI GÜZ YARIYILI',
  };

  // Pagination calculations
  const totalPages = Math.ceil(students.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentStudents = useMemo(
    () => students.slice(startIndex, endIndex),
    [students, startIndex, endIndex]
  );

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages: (number | 'ellipsis')[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('ellipsis');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('ellipsis');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-8 py-12">
        {/* Header Section - ZARA style minimalist */}
        <div className="mb-12">
          <div className="mb-2">
            <h1 className="text-3xl font-light tracking-wide text-foreground uppercase">
              BAŞKENT ÜNİVERSİTESİ
            </h1>
          </div>
          <div className="mb-6">
            <p className="text-sm font-light text-muted-foreground tracking-wide">
              {courseInfo.academicYear}
            </p>
          </div>
          <div className="mb-8">
            <h2 className="text-xl font-light tracking-wide text-foreground uppercase">
              SON NOT DÖKÜM BELGESİ
            </h2>
          </div>
        </div>

        {/* Course Information Section */}
        <div className="mb-10 border-b border-border pb-8">
          <div className="grid grid-cols-2 gap-6 max-w-2xl">
            <div className="space-y-1">
              <p className="text-xs font-light text-muted-foreground uppercase tracking-wider">
                Dersin Sorumlusu
              </p>
              <p className="text-sm font-light text-foreground">{courseInfo.instructor}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-light text-muted-foreground uppercase tracking-wider">
                Dersin Kodu
              </p>
              <p className="text-sm font-light text-foreground">{courseInfo.code}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-light text-muted-foreground uppercase tracking-wider">
                Dersin Adı
              </p>
              <p className="text-sm font-light text-foreground">{courseInfo.name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-light text-muted-foreground uppercase tracking-wider">
                Dersin Şubesi
              </p>
              <p className="text-sm font-light text-foreground">{courseInfo.section}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-light text-muted-foreground uppercase tracking-wider">
                Sınıf Mevcudu
              </p>
              <p className="text-sm font-light text-foreground">{students.length}</p>
            </div>
          </div>
        </div>

        {/* Student Table */}
        {loading ? (
          <div className="text-center py-16">
            <p className="text-sm font-light text-muted-foreground">Loading...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-sm font-light text-muted-foreground">No students found</p>
          </div>
        ) : (
          <>
            <div className="border border-border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border hover:bg-transparent">
                    <TableHead className="text-xs font-light text-muted-foreground uppercase tracking-wider py-4 px-6">
                      Sıra No
                    </TableHead>
                    <TableHead className="text-xs font-light text-muted-foreground uppercase tracking-wider py-4 px-6">
                      Bölüm
                    </TableHead>
                    <TableHead className="text-xs font-light text-muted-foreground uppercase tracking-wider py-4 px-6">
                      Öğrenci No
                    </TableHead>
                    <TableHead className="text-xs font-light text-muted-foreground uppercase tracking-wider py-4 px-6">
                      Soyadı Adı
                    </TableHead>
                    <TableHead className="text-xs font-light text-muted-foreground uppercase tracking-wider py-4 px-6">
                      Harf Notu
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentStudents.map((student, index) => (
                    <TableRow
                      key={student.studentNumber}
                      className="border-b border-border/50 hover:bg-muted/50 transition-colors last:border-0"
                    >
                      <TableCell className="text-sm font-light text-foreground py-4 px-6">
                        {startIndex + index + 1}
                      </TableCell>
                      <TableCell className="text-sm font-light text-foreground py-4 px-6">
                        {student.department}
                      </TableCell>
                      <TableCell className="text-sm font-light text-foreground py-4 px-6">
                        {student.studentNumber}
                      </TableCell>
                      <TableCell className="text-sm font-light text-foreground py-4 px-6 uppercase">
                        {student.nameSurname}
                      </TableCell>
                      <TableCell className="text-sm font-light text-foreground py-4 px-6">
                        {student.note}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-12 flex items-center justify-between border-t border-border pt-8">
                <div className="text-xs font-light text-muted-foreground">
                  Showing {startIndex + 1} to {Math.min(endIndex, students.length)} of{' '}
                  {students.length} entries
                </div>
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <button
                        onClick={() => {
                          if (currentPage > 1) setCurrentPage(currentPage - 1);
                        }}
                        disabled={currentPage === 1}
                        className="flex items-center gap-1 px-2.5 py-2 text-sm font-light text-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors rounded-md"
                      >
                        <ChevronLeftIcon className="h-4 w-4" />
                        <span className="hidden sm:block">Previous</span>
                      </button>
                    </PaginationItem>
                    {getPageNumbers().map((page, index) => (
                      <PaginationItem key={index}>
                        {page === 'ellipsis' ? (
                          <PaginationEllipsis />
                        ) : (
                          <button
                            onClick={() => setCurrentPage(page as number)}
                            className={`min-w-[36px] h-9 px-3 text-sm font-light transition-colors rounded-md ${
                              currentPage === page
                                ? 'border border-foreground text-foreground bg-background'
                                : 'text-muted-foreground hover:bg-muted'
                            }`}
                          >
                            {page}
                          </button>
                        )}
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <button
                        onClick={() => {
                          if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                        }}
                        disabled={currentPage === totalPages}
                        className="flex items-center gap-1 px-2.5 py-2 text-sm font-light text-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors rounded-md"
                      >
                        <span className="hidden sm:block">Next</span>
                        <ChevronRightIcon className="h-4 w-4" />
                      </button>
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

