import { User, Student } from '@prisma/client';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Users, GraduationCap, Building2, UserCheck, TrendingUp, Calendar, FileText, ChevronLeftIcon, ChevronRightIcon, Download, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Spinner } from '../components/ui/spinner';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';

export function Home() {
  const [users, setUsers] = useState<User[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingPdf, setProcessingPdf] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [pdfStudents, setPdfStudents] = useState<Student[]>([]);
  const [pdfCurrentPage, setPdfCurrentPage] = useState(1);
  const [generatedPdfs, setGeneratedPdfs] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'passed' | 'failed'>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');

  const ITEMS_PER_PAGE = 50;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [usersData, studentsData] = await Promise.all([
          window.electron.ipcRenderer.invoke('get-all-users'),
          window.electron.ipcRenderer.invoke('get-all-students'),
        ]);
        setUsers(usersData);
        setStudents(studentsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Calculate statistics
  const stats = useMemo(() => {
    const uniqueDepartments = new Set(students.map((s) => s.department)).size;
    const studentsWithNotes = students.filter((s) => s.note && s.note !== 'XX').length;
    const recentStudents = students
      .filter((s) => {
        const created = new Date(s.createdAt);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return created >= weekAgo;
      })
      .length;

    return {
      totalStudents: students.length,
      totalUsers: users.length,
      uniqueDepartments,
      studentsWithNotes,
      recentStudents,
    };
  }, [students, users]);

  // Get recent students
  const recentStudents = useMemo(() => {
    return [...students]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [students]);

  // Get department distribution
  const departmentStats = useMemo(() => {
    const deptMap = new Map<string, number>();
    students.forEach((student) => {
      const count = deptMap.get(student.department) || 0;
      deptMap.set(student.department, count + 1);
    });
    return Array.from(deptMap.entries())
      .map(([department, count]) => ({ department, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [students]);

  // Generate random Passed/Failed status for students (stable per student)
  const studentStatuses = useMemo(() => {
    const statusMap = new Map<string, 'Passed' | 'Failed'>();
    pdfStudents.forEach((student) => {
      if (!statusMap.has(student.studentNumber)) {
        statusMap.set(student.studentNumber, Math.random() > 0.5 ? 'Passed' : 'Failed');
      }
    });
    return statusMap;
  }, [pdfStudents]);

  // Get unique departments for filter
  const uniqueDepartments = useMemo(() => {
    const depts = new Set(pdfStudents.map((s) => s.department));
    return Array.from(depts).sort();
  }, [pdfStudents]);

  // Filter students based on search query, status, and department
  const filteredPdfStudents = useMemo(() => {
    let filtered = pdfStudents;

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (student) =>
          student.nameSurname.toLowerCase().includes(query) ||
          student.studentNumber.toLowerCase().includes(query) ||
          student.department.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((student) => {
        const status = studentStatuses.get(student.studentNumber) || 'Failed';
        return status.toLowerCase() === statusFilter;
      });
    }

    // Department filter
    if (departmentFilter !== 'all') {
      filtered = filtered.filter((student) => student.department === departmentFilter);
    }

    return filtered;
  }, [pdfStudents, searchQuery, statusFilter, departmentFilter, studentStatuses]);

  // PDF Results Pagination calculations
  const pdfTotalPages = Math.ceil(filteredPdfStudents.length / ITEMS_PER_PAGE);
  const pdfStartIndex = (pdfCurrentPage - 1) * ITEMS_PER_PAGE;
  const pdfEndIndex = pdfStartIndex + ITEMS_PER_PAGE;
  const currentPdfStudents = useMemo(
    () => filteredPdfStudents.slice(pdfStartIndex, pdfEndIndex),
    [filteredPdfStudents, pdfStartIndex, pdfEndIndex]
  );

  // Reset to first page when filters change
  useEffect(() => {
    setPdfCurrentPage(1);
  }, [searchQuery, statusFilter, departmentFilter]);

  // Generate minimal PDF content (empty PDF)
  const generateEmptyPdf = (): string => {
    // Minimal valid PDF structure
    return `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << >> >>
endobj
xref
0 4
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
trailer
<< /Size 4 /Root 1 0 R >>
startxref
179
%%EOF`;
  };

  // Handle PDF download
  const handleDownloadPdf = (pdfName: string) => {
    try {
      const pdfContent = generateEmptyPdf();
      const blob = new Blob([pdfContent], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = pdfName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
    }
  };

  // Generate page numbers for PDF pagination
  const getPdfPageNumbers = () => {
    const pages: (number | 'ellipsis')[] = [];
    const maxVisible = 5;

    if (pdfTotalPages <= maxVisible) {
      for (let i = 1; i <= pdfTotalPages; i++) {
        pages.push(i);
      }
    } else {
      if (pdfCurrentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(pdfTotalPages);
      } else if (pdfCurrentPage >= pdfTotalPages - 2) {
        pages.push(1);
        pages.push('ellipsis');
        for (let i = pdfTotalPages - 3; i <= pdfTotalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('ellipsis');
        for (let i = pdfCurrentPage - 1; i <= pdfCurrentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(pdfTotalPages);
      }
    }

    return pages;
  };

  // Handle PDF drop
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const pdfFile = acceptedFiles.find((file) => file.type === 'application/pdf');
    
    if (!pdfFile) {
      return;
    }

    setProcessingPdf(true);
    setShowResults(false);

    // Simulate processing for 15 seconds
    setTimeout(async () => {
      try {
        // Fetch students data (same as Students page)
        const studentsData = await window.electron.ipcRenderer.invoke('get-all-students');
        setPdfStudents(studentsData);
        setGeneratedPdfs(['STUDENT_REPORT.PDF', 'STUDENT_SEPARATION.PDF']);
        setProcessingPdf(false);
        setShowResults(true);
        setPdfCurrentPage(1); // Reset to first page
        setSearchQuery(''); // Reset search query
        setStatusFilter('all'); // Reset status filter
        setDepartmentFilter('all'); // Reset department filter
      } catch (error) {
        console.error('Error processing PDF:', error);
        setProcessingPdf(false);
      }
    }, 15000);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
    },
    noClick: true,
    noKeyboard: true,
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-8 py-12">
          <p className="text-sm font-light text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div {...getRootProps()} className="min-h-screen bg-background relative">
      <input {...getInputProps()} />
      
      {/* Full-screen dropzone overlay */}
      {isDragActive && (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm border-2 border-dashed border-foreground/20 flex items-center justify-center">
          <div className="text-center space-y-4">
            <FileText className="h-16 w-16 text-foreground/50 mx-auto" />
            <p className="text-xl font-light text-foreground uppercase tracking-wide">
              Drop PDF File Here
            </p>
            <p className="text-sm font-light text-muted-foreground">
              Release to upload
            </p>
          </div>
        </div>
      )}

      {/* Processing overlay */}
      {processingPdf && (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center">
          <div className="text-center space-y-6">
            <Spinner className="h-12 w-12 text-foreground mx-auto" />
            <div className="space-y-2">
              <p className="text-xl font-light text-foreground uppercase tracking-wide">
                Processing PDF
              </p>
              <p className="text-sm font-light text-muted-foreground">
                Please wait...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Backdrop overlay when showing results */}
      {showResults && (
        <div className="fixed inset-0 z-40 bg-background/20 backdrop-blur-[1px]" />
      )}

      {/* PDF Results Section */}
      {showResults && pdfStudents.length > 0 && (
        <div className="fixed inset-0 z-50 overflow-y-auto pointer-events-auto">
          <div className="min-h-screen bg-background/80 backdrop-blur-sm">
            <div className="max-w-7xl mx-auto px-8 py-12">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-light tracking-wide text-foreground uppercase mb-2">
                  PDF Processing Results
                </h2>
                <p className="text-sm font-light text-muted-foreground tracking-wide">
                  Student grades from uploaded PDF
                </p>
              </div>
            </div>
            
            {/* Filters Section */}
            <div className="mb-6 space-y-4">
              {/* Search Bar */}
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search by name, student number, or department..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 text-sm font-light"
                />
              </div>

              {/* Filter Controls */}
              <div className="flex flex-wrap items-center gap-4">
                {/* Status Filter */}
                <div className="flex items-center gap-2">
                  <label className="text-xs font-light text-muted-foreground uppercase tracking-wider">
                    Status:
                  </label>
                  <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as 'all' | 'passed' | 'failed')}>
                    <SelectTrigger className="w-[140px] text-sm font-light h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all" className="text-sm font-light">All</SelectItem>
                      <SelectItem value="passed" className="text-sm font-light text-green-600">
                        Passed
                      </SelectItem>
                      <SelectItem value="failed" className="text-sm font-light text-red-600">
                        Failed
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Department Filter */}
                <div className="flex items-center gap-2">
                  <label className="text-xs font-light text-muted-foreground uppercase tracking-wider">
                    Department:
                  </label>
                  <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                    <SelectTrigger className="w-[200px] text-sm font-light h-9">
                      <SelectValue placeholder="All Departments" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all" className="text-sm font-light">All Departments</SelectItem>
                      {uniqueDepartments.map((dept) => (
                        <SelectItem key={dept} value={dept} className="text-sm font-light">
                          {dept}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Clear Filters Button */}
                {(statusFilter !== 'all' || departmentFilter !== 'all' || searchQuery) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('all');
                      setDepartmentFilter('all');
                    }}
                    className="text-xs font-light uppercase tracking-wider h-9"
                  >
                    Clear Filters
                  </Button>
                )}
              </div>

              {/* Results Count */}
              {(searchQuery || statusFilter !== 'all' || departmentFilter !== 'all') && (
                <p className="text-xs font-light text-muted-foreground">
                  {filteredPdfStudents.length} result{filteredPdfStudents.length !== 1 ? 's' : ''} found
                </p>
              )}
            </div>
          </div>

          {/* Generated PDF Files */}
          {generatedPdfs.length > 0 && (
            <div className="mb-8">
              <Card className="border-border/50">
                <CardHeader className="border-b border-border/50 pb-6">
                  <CardTitle className="text-sm font-light text-foreground uppercase tracking-wider">
                    Generated Files
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {generatedPdfs.map((pdfName) => (
                      <div
                        key={pdfName}
                        className="flex items-center justify-between p-4 border border-border/50 rounded-lg hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                          <span className="text-sm font-light text-foreground uppercase">
                            {pdfName}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs font-light uppercase tracking-wider hover:bg-muted"
                          onClick={() => handleDownloadPdf(pdfName)}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          
          <Card className="border-border/50">
            <CardContent className="p-0">
              <div className="border border-border/50 rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-border/50 hover:bg-transparent">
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
                        Durum
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentPdfStudents.map((student, index) => {
                      const status = studentStatuses.get(student.studentNumber) || 'Failed';
                      return (
                        <TableRow
                          key={student.studentNumber}
                          className="border-b border-border/50 hover:bg-muted/50 transition-colors last:border-0"
                        >
                          <TableCell className="text-sm font-light text-foreground py-4 px-6">
                            {pdfStartIndex + index + 1}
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
                          <TableCell className="text-sm font-light py-4 px-6">
                            <span
                              className={`${
                                status === 'Passed'
                                  ? 'text-green-600'
                                  : 'text-red-600'
                              }`}
                            >
                              {status}
                            </span>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Pagination */}
          {pdfTotalPages > 1 && (
            <div className="mt-8 flex items-center justify-between border-t border-border pt-8">
              <div className="text-xs font-light text-muted-foreground">
                Showing {filteredPdfStudents.length > 0 ? pdfStartIndex + 1 : 0} to {Math.min(pdfEndIndex, filteredPdfStudents.length)} of{' '}
                {filteredPdfStudents.length} entries
              </div>
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <button
                      onClick={() => {
                        if (pdfCurrentPage > 1) setPdfCurrentPage(pdfCurrentPage - 1);
                      }}
                      disabled={pdfCurrentPage === 1}
                      className="flex items-center gap-1 px-2.5 py-2 text-sm font-light text-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors rounded-md"
                    >
                      <ChevronLeftIcon className="h-4 w-4" />
                      <span className="hidden sm:block">Previous</span>
                    </button>
                  </PaginationItem>
                  {getPdfPageNumbers().map((page, index) => (
                    <PaginationItem key={index}>
                      {page === 'ellipsis' ? (
                        <PaginationEllipsis />
                      ) : (
                        <button
                          onClick={() => setPdfCurrentPage(page as number)}
                          className={`min-w-[36px] h-9 px-3 text-sm font-light transition-colors rounded-md ${
                            pdfCurrentPage === page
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
                        if (pdfCurrentPage < pdfTotalPages) setPdfCurrentPage(pdfCurrentPage + 1);
                      }}
                      disabled={pdfCurrentPage === pdfTotalPages}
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
            </div>
          </div>
        </div>
      )}

      {/* Dashboard Content - Dimmed when showing results */}
      <div className={`max-w-7xl mx-auto px-8 py-12 ${showResults ? 'pointer-events-none opacity-80' : ''}`}>
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-3xl font-light tracking-wide text-foreground uppercase mb-2">
              Dashboard
            </h1>
            <p className="text-sm font-light text-muted-foreground tracking-wide">
              Student Management System Overview
            </p>
          </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-light text-muted-foreground uppercase tracking-wider">
                Total Students
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-light text-foreground">{stats.totalStudents}</p>
                </div>
                <GraduationCap className="h-8 w-8 text-muted-foreground/50" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-light text-muted-foreground uppercase tracking-wider">
                Total Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-light text-foreground">{stats.totalUsers}</p>
                </div>
                <Users className="h-8 w-8 text-muted-foreground/50" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-light text-muted-foreground uppercase tracking-wider">
                Departments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-light text-foreground">{stats.uniqueDepartments}</p>
                </div>
                <Building2 className="h-8 w-8 text-muted-foreground/50" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-light text-muted-foreground uppercase tracking-wider">
                With Grades
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-light text-foreground">{stats.studentsWithNotes}</p>
                </div>
                <UserCheck className="h-8 w-8 text-muted-foreground/50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Recent Students */}
          <Card className="lg:col-span-2 border-border/50">
            <CardHeader className="border-b border-border/50 pb-6">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-light text-foreground uppercase tracking-wider">
                  Recent Students
                </CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {recentStudents.length === 0 ? (
                <p className="text-sm font-light text-muted-foreground text-center py-8">
                  No students found
                </p>
              ) : (
                <div className="border border-border/50 rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-b border-border/50 hover:bg-transparent">
                        <TableHead className="text-xs font-light text-muted-foreground uppercase tracking-wider py-3 px-4">
                          Student Number
                        </TableHead>
                        <TableHead className="text-xs font-light text-muted-foreground uppercase tracking-wider py-3 px-4">
                          Name
                        </TableHead>
                        <TableHead className="text-xs font-light text-muted-foreground uppercase tracking-wider py-3 px-4">
                          Department
                        </TableHead>
                        <TableHead className="text-xs font-light text-muted-foreground uppercase tracking-wider py-3 px-4">
                          Grade
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentStudents.map((student) => (
                        <TableRow
                          key={student.studentNumber}
                          className="border-b border-border/50 hover:bg-muted/30 transition-colors last:border-0"
                        >
                          <TableCell className="text-sm font-light text-foreground py-3 px-4">
                            {student.studentNumber}
                          </TableCell>
                          <TableCell className="text-sm font-light text-foreground py-3 px-4 uppercase">
                            {student.nameSurname}
                          </TableCell>
                          <TableCell className="text-sm font-light text-foreground py-3 px-4">
                            {student.department}
                          </TableCell>
                          <TableCell className="text-sm font-light text-foreground py-3 px-4">
                            {student.note}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Department Distribution */}
          <Card className="border-border/50">
            <CardHeader className="border-b border-border/50 pb-6">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-light text-foreground uppercase tracking-wider">
                  Top Departments
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {departmentStats.length === 0 ? (
                <p className="text-sm font-light text-muted-foreground text-center py-8">
                  No data available
                </p>
              ) : (
                <div className="space-y-4">
                  {departmentStats.map((dept) => {
                    const percentage = (dept.count / stats.totalStudents) * 100;
                    return (
                      <div key={dept.department} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-light text-foreground uppercase">
                            {dept.department}
                          </p>
                          <p className="text-sm font-light text-muted-foreground">{dept.count}</p>
                        </div>
                        <div className="h-1 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-foreground/20 transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-light text-muted-foreground uppercase tracking-wider">
                Students Added This Week
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-light text-foreground">{stats.recentStudents}</p>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-light text-muted-foreground uppercase tracking-wider">
                Students Without Grades
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-light text-foreground">
                {stats.totalStudents - stats.studentsWithNotes}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}


