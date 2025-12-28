import java.util.Scanner;
class add{
    void add(int a,int b)
    {
        System.out.println(a+b);
    }
    void add(double a,double b)
    {
        System.out.println(a+b);
    }
    void add(String a,String b)
    {
        System.out.println(a+b);
    }

}
class Hello {
    public static void main(String[] args) {
        System.out.println("Java is working on Linux!");
        Scanner sc=new Scanner(System.in);
        System.out.println("Enter two integers:");
        int a=sc.nextInt();
        int b=sc.nextInt();
        System.out.println("Enter two doubles:");
        double c=sc.nextDouble();
        double d=sc.nextDouble();
        System.out.println("Enter two strings:");
        String e=sc.next();
        String f=sc.next();
        add obj=new add();
        obj.add(a,b);
        obj.add(c,d);
        obj.add(e,f);
        sc.close(); 
    }
}